-- ============================================
-- DB-level tests for save_canvas_session() (ticket 008)
--
-- Run against the local database WITHOUT touching stored data:
--   docker exec -i supabase_db_Colors psql -U postgres -d postgres \
--     -v ON_ERROR_STOP=1 < supabase/tests/save_canvas_session.test.sql
--
-- The whole run is wrapped in BEGIN ... ROLLBACK, and auth.uid() is
-- spoofed via request.jwt.claims, so no data survives the script.
-- ============================================

\set ON_ERROR_STOP on

BEGIN;

-- Seed users (rolled back at the end)
INSERT INTO auth.users (id, email)
VALUES
    ('aaaaaaaa-0000-4000-8000-000000000001', 'alice@test.local'),
    ('bbbbbbbb-0000-4000-8000-000000000002', 'bob@test.local'),
    ('cccccccc-0000-4000-8000-000000000003', 'carol@test.local');

-- public.users rows are created automatically by the handle_new_user trigger

-- Seed colors
INSERT INTO public.colors (hex, owner_id) VALUES
    ('ABCDEF', 'aaaaaaaa-0000-4000-8000-000000000001'),  -- owned by alice
    ('FF0000', 'aaaaaaaa-0000-4000-8000-000000000001'); -- owned by alice, not by bob
INSERT INTO public.colors (hex, owner_id, is_rented, rental_expires) VALUES
    ('123456', 'aaaaaaaa-0000-4000-8000-000000000001', true, NOW() - INTERVAL '1 minute'), -- expired rental
    ('654321', 'aaaaaaaa-0000-4000-8000-000000000001', true, NOW() + INTERVAL '30 minutes'); -- active rental

DO $$
DECLARE
    v_alice UUID := 'aaaaaaaa-0000-4000-8000-000000000001';
    v_bob   UUID := 'bbbbbbbb-0000-4000-8000-000000000002';
    v_carol UUID := 'cccccccc-0000-4000-8000-000000000003';
    v_result JSONB;
    v_session_id UUID;
BEGIN
    -- 1. Anonymous caller is rejected
    PERFORM set_config('request.jwt.claims', '', true);
    v_result := save_canvas_session('{"strokes": []}'::jsonb);
    IF v_result->>'success' = 'true' OR v_result->>'error' <> 'Not authenticated' THEN
        RAISE EXCEPTION 'TEST 1 FAILED (anonymous): %', v_result;
    END IF;
    RAISE NOTICE 'TEST 1 PASS: anonymous save rejected';

    -- 2. Owner saves strokes with owned colors -> success
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_alice)::text, true);
    v_result := save_canvas_session(jsonb_build_object(
        'name', 'Alice sketch',
        'strokes', jsonb_build_array(
            jsonb_build_object('color', 'ABCDEF', 'size', 8, 'points', jsonb_build_array(jsonb_build_array(1, 2))),
            jsonb_build_object('color', 'eraser', 'size', 16, 'points', jsonb_build_array(jsonb_build_array(3, 4)))
        )
    ));
    IF v_result->>'success' IS DISTINCT FROM 'true' THEN
        RAISE EXCEPTION 'TEST 2 FAILED (owned colors): %', v_result;
    END IF;
    v_session_id := (v_result->>'id')::uuid;
    RAISE NOTICE 'TEST 2 PASS: owned colors + eraser accepted, session %', v_session_id;

    -- 3. Unowned color rejected with the offending hex named
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_bob)::text, true);
    v_result := save_canvas_session(jsonb_build_object(
        'strokes', jsonb_build_array(
            jsonb_build_object('color', 'ABCDEF', 'size', 8, 'points', jsonb_build_array(jsonb_build_array(1, 2)))
        )
    ));
    IF v_result->>'success' = 'true' OR v_result->>'hex' <> 'ABCDEF' THEN
        RAISE EXCEPTION 'TEST 3 FAILED (unowned): %', v_result;
    END IF;
    RAISE NOTICE 'TEST 3 PASS: unowned hex rejected, error: %', v_result->>'error';

    -- 4. Expired rental rejected even though owner_id matches
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_alice)::text, true);
    v_result := save_canvas_session(jsonb_build_object(
        'strokes', jsonb_build_array(
            jsonb_build_object('color', '123456', 'size', 8, 'points', jsonb_build_array(jsonb_build_array(1, 2)))
        )
    ));
    IF v_result->>'success' = 'true' OR v_result->>'hex' <> '123456' THEN
        RAISE EXCEPTION 'TEST 4 FAILED (expired rental): %', v_result;
    END IF;
    RAISE NOTICE 'TEST 4 PASS: expired rental rejected despite matching owner_id';

    -- 5. Active (unexpired) rental passes (no renter_id column in schema)
    v_result := save_canvas_session(jsonb_build_object(
        'strokes', jsonb_build_array(
            jsonb_build_object('color', '654321', 'size', 8, 'points', jsonb_build_array(jsonb_build_array(1, 2)))
        )
    ));
    IF v_result->>'success' IS DISTINCT FROM 'true' THEN
        RAISE EXCEPTION 'TEST 5 FAILED (active rental): %', v_result;
    END IF;
    RAISE NOTICE 'TEST 5 PASS: unexpired rental accepted';

    -- 6. Non-owner cannot save over someone else's session
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_carol)::text, true);
    v_result := save_canvas_session(jsonb_build_object('id', v_session_id, 'strokes', jsonb_build_array()));
    IF v_result->>'success' = 'true' OR v_result->>'error' <> 'Session not found or not owned by you' THEN
        RAISE EXCEPTION 'TEST 6 FAILED (foreign session): %', v_result;
    END IF;
    RAISE NOTICE 'TEST 6 PASS: non-owner session rejected';

    -- 7. Owner updates own session (same id) -> success, strokes replaced
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_alice)::text, true);
    v_result := save_canvas_session(jsonb_build_object(
        'id', v_session_id, 'name', 'Alice sketch v2',
        'strokes', jsonb_build_array(
            jsonb_build_object('color', 'FF0000', 'size', 3, 'points', jsonb_build_array(jsonb_build_array(5, 6)))
        )
    ));
    IF v_result->>'success' IS DISTINCT FROM 'true' OR v_result->>'id' <> v_session_id::text THEN
        RAISE EXCEPTION 'TEST 7 FAILED (update own session): %', v_result;
    END IF;
    IF (SELECT strokes FROM public.canvas_sessions WHERE id = v_session_id) <>
       jsonb_build_array(jsonb_build_object('color', 'FF0000', 'size', 3, 'points', jsonb_build_array(jsonb_build_array(5, 6)))) THEN
        RAISE EXCEPTION 'TEST 7b FAILED: strokes not persisted';
    END IF;
    RAISE NOTICE 'TEST 7 PASS: owner updated own session';

    -- 8. Malformed stroke payload rejected
    v_result := save_canvas_session('{"strokes": "nope"}'::jsonb);
    IF v_result->>'success' = 'true' THEN
        RAISE EXCEPTION 'TEST 8 FAILED (malformed strokes): %', v_result;
    END IF;
    RAISE NOTICE 'TEST 8 PASS: malformed strokes rejected: %', v_result->>'error';
END;
$$;

ROLLBACK;