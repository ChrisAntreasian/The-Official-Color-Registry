-- ============================================
-- Migration: Canvas sessions + server-enforced save RPC
-- Ticket: 008 (Drawing Phase 2 — server-enforced color ownership, Option A)
-- Date: 2026-12-09
-- ============================================

-- --------------------------------------------
-- canvas_sessions table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS public.canvas_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT 'Untitled',
    strokes JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT canvas_sessions_name_length CHECK (char_length(name) <= 100)
);

CREATE INDEX IF NOT EXISTS idx_canvas_sessions_owner
    ON public.canvas_sessions(owner_id);
CREATE INDEX IF NOT EXISTS idx_canvas_sessions_updated
    ON public.canvas_sessions(owner_id, updated_at DESC);

CREATE TRIGGER on_canvas_session_update
    BEFORE UPDATE ON public.canvas_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- --------------------------------------------
-- Row Level Security
-- The save RPC is SECURITY INVOKER, so RLS policies
-- double as the write guard for direct table access.
-- --------------------------------------------
ALTER TABLE public.canvas_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own canvas sessions"
    ON public.canvas_sessions;
CREATE POLICY "Users can view their own canvas sessions"
    ON public.canvas_sessions FOR SELECT
    USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can insert their own canvas sessions"
    ON public.canvas_sessions;
CREATE POLICY "Users can insert their own canvas sessions"
    ON public.canvas_sessions FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can update their own canvas sessions"
    ON public.canvas_sessions;
CREATE POLICY "Users can update their own canvas sessions"
    ON public.canvas_sessions FOR UPDATE
    USING (auth.uid() = owner_id);

-- --------------------------------------------
-- save_canvas_session(session JSONB)
-- SECURITY INVOKER: runs as the calling user, so
-- auth.uid() and the canvas_sessions RLS policies
-- enforce ownership.
--
-- A stroke is { color, size, points } where color is either
-- 'eraser' (background) or a 6-char hex. Every hex color in
-- the session must be CURRENTLY usable by auth.uid():
--   - owned (colors.owner_id = auth.uid()) and not currently
--     rented out, OR
--   - rented with an unexpired rental (is_rented AND
--     rental_expires > now()). A rented color whose rental has
--     expired is rejected even when owner_id matches.
-- NOTE: the schema has no renter_id column, so an unexpired
-- rental passes for any user; tracking the renter is a
-- follow-up (see ticket report).
--
-- On rejection returns:
--   { success: false, error: '...', hex: '<first offender>',
--     offending: ['<hex>', ...] }
-- --------------------------------------------
CREATE OR REPLACE FUNCTION save_canvas_session(session JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_id UUID;
    v_name TEXT;
    v_strokes JSONB;
    v_hex TEXT;
    v_colors TEXT[];
    v_offending TEXT[] := ARRAY[]::TEXT[];
BEGIN
    IF v_uid IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
    END IF;

    -- Existing session? Must belong to the caller.
    BEGIN
        v_id := NULLIF(session->>'id', '')::uuid;
    EXCEPTION
        WHEN OTHERS THEN
            RETURN jsonb_build_object('success', false, 'error', 'Invalid session id');
    END;

    IF v_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM public.canvas_sessions
            WHERE id = v_id AND owner_id = v_uid
        ) THEN
            RETURN jsonb_build_object(
                'success', false,
                'error', 'Session not found or not owned by you'
            );
        END IF;
    END IF;

    v_name := COALESCE(NULLIF(session->>'name', ''), 'Untitled');
    IF char_length(v_name) > 100 THEN
        v_name := left(v_name, 100);
    END IF;

    v_strokes := COALESCE(session->'strokes', '[]'::jsonb);
    IF jsonb_typeof(v_strokes) <> 'array' THEN
        RETURN jsonb_build_object('success', false, 'error', 'strokes must be an array');
    END IF;

    IF EXISTS (
        SELECT 1 FROM jsonb_array_elements(v_strokes) AS s
        WHERE jsonb_typeof(s) <> 'object'
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Each stroke must be an object');
    END IF;

    -- Distinct stroke colors, in first-seen order.
    SELECT ARRAY(
        SELECT DISTINCT upper(s->>'color')
        FROM jsonb_array_elements(v_strokes) AS s
        WHERE s ? 'color'
    )
    INTO v_colors;

    -- Server-enforced ownership check (Option A).
    FOREACH v_hex IN ARRAY COALESCE(v_colors, ARRAY[]::TEXT[])
    LOOP
        CONTINUE WHEN v_hex IS NULL OR v_hex = 'ERASER';

        IF v_hex !~ '^[0-9A-F]{6}$'
            OR NOT EXISTS (
                SELECT 1
                FROM public.colors c
                WHERE c.hex = v_hex
                  AND (
                        (NOT c.is_rented AND c.owner_id = v_uid)
                     OR (c.is_rented
                         AND c.rental_expires IS NOT NULL
                         AND c.rental_expires > NOW())
                  )
            )
        THEN
            v_offending := array_append(v_offending, v_hex);
        END IF;
    END LOOP;

    IF array_length(v_offending, 1) > 0 THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'You do not own #' || v_offending[1]
                     || ' — remove it from your drawing before saving',
            'hex', v_offending[1],
            'offending', to_jsonb(v_offending)
        );
    END IF;

    IF v_id IS NULL THEN
        INSERT INTO public.canvas_sessions (owner_id, name, strokes)
        VALUES (v_uid, v_name, v_strokes)
        RETURNING id INTO v_id;
    ELSE
        UPDATE public.canvas_sessions
        SET name = v_name,
            strokes = v_strokes
        WHERE id = v_id;
    END IF;

    RETURN jsonb_build_object('success', true, 'id', v_id);
END;
$$;