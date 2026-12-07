-- ============================================
-- Migration: Admin RPC functions
-- Date: 2026-12-07
-- Purpose: Server-side admin actions (fine/reward) with is_admin
--          enforcement and audit logging, plus admin read helpers.
-- Note:    SQL only — apply with `supabase db push` / `supabase migration up`.
-- ============================================

-- ============================================
-- fine_user: deduct balance from a user, log to admin_audit_log
-- Caller must be an admin (checked via auth.uid()).
-- Cannot drive balance below 0 (CHECK constraint at 001_initial_schema.sql).
-- ============================================
CREATE OR REPLACE FUNCTION fine_user(
    p_user_id UUID,
    p_amount INTEGER,
    p_reason TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_admin_id UUID;
    v_target_balance INTEGER;
    v_new_balance INTEGER;
BEGIN
    v_admin_id := auth.uid();

    -- Server-side admin enforcement
    IF v_admin_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.users WHERE id = v_admin_id AND is_admin = true
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    -- Validate amount
    IF p_amount IS NULL OR p_amount <= 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Amount must be positive');
    END IF;

    -- Validate target and balance
    SELECT balance INTO v_target_balance FROM public.users WHERE id = p_user_id;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'User not found');
    END IF;

    IF v_target_balance < p_amount THEN
        RETURN jsonb_build_object('success', false, 'error', 'Insufficient balance');
    END IF;

    -- Apply the fine
    UPDATE public.users SET balance = balance - p_amount WHERE id = p_user_id;

    v_new_balance := v_target_balance - p_amount;

    -- Audit log
    INSERT INTO public.admin_audit_log (admin_id, action_type, description, target_type, target_id)
    VALUES (v_admin_id, 'fine', 'Fined ' || p_amount || ' credits: ' || p_reason, 'user', p_user_id::TEXT);

    RETURN jsonb_build_object('success', true, 'new_balance', v_new_balance);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- reward_user: add balance to a user, log to admin_audit_log
-- Caller must be an admin (checked via auth.uid()).
-- ============================================
CREATE OR REPLACE FUNCTION reward_user(
    p_user_id UUID,
    p_amount INTEGER,
    p_reason TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_admin_id UUID;
    v_new_balance INTEGER;
BEGIN
    v_admin_id := auth.uid();

    -- Server-side admin enforcement
    IF v_admin_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.users WHERE id = v_admin_id AND is_admin = true
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    -- Validate amount
    IF p_amount IS NULL OR p_amount <= 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'Amount must be positive');
    END IF;

    -- Validate target
    IF NOT EXISTS (
        SELECT 1 FROM public.users WHERE id = p_user_id
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'User not found');
    END IF;

    -- Apply the reward
    UPDATE public.users SET balance = balance + p_amount WHERE id = p_user_id;

    SELECT balance INTO v_new_balance FROM public.users WHERE id = p_user_id;

    -- Audit log
    INSERT INTO public.admin_audit_log (admin_id, action_type, description, target_type, target_id)
    VALUES (v_admin_id, 'reward', 'Rewarded ' || p_amount || ' credits: ' || p_reason, 'user', p_user_id::TEXT);

    RETURN jsonb_build_object('success', true, 'new_balance', v_new_balance);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- get_admin_users: list users for the admin dashboard (admin only)
-- No emails — id, username, balance, is_admin, role, created_at only.
-- ============================================
CREATE OR REPLACE FUNCTION get_admin_users()
RETURNS JSONB AS $$
DECLARE
    v_admin_id UUID;
BEGIN
    v_admin_id := auth.uid();

    IF v_admin_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.users WHERE id = v_admin_id AND is_admin = true
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'users', (
            SELECT COALESCE(jsonb_agg(jsonb_build_object(
                'id', u.id,
                'username', u.username,
                'balance', u.balance,
                'is_admin', COALESCE(u.is_admin, false),
                'role', COALESCE(u.role, 'user'),
                'created_at', u.created_at
            ) ORDER BY u.created_at DESC), '[]'::jsonb)
            FROM public.users u
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- get_audit_log: most recent audit entries across ALL admins (admin only)
-- ============================================
CREATE OR REPLACE FUNCTION get_audit_log(
    p_limit INTEGER DEFAULT 50
)
RETURNS JSONB AS $$
DECLARE
    v_admin_id UUID;
BEGIN
    v_admin_id := auth.uid();

    IF v_admin_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.users WHERE id = v_admin_id AND is_admin = true
    ) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Not authorized');
    END IF;

    -- Clamp limit to a sane range
    IF p_limit IS NULL OR p_limit < 1 THEN
        p_limit := 50;
    END IF;
    IF p_limit > 200 THEN
        p_limit := 200;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'entries', (
            SELECT COALESCE(jsonb_agg(jsonb_build_object(
                'id', a.id,
                'admin_id', a.admin_id,
                'action_type', a.action_type,
                'description', a.description,
                'target_type', a.target_type,
                'target_id', a.target_id,
                'timestamp', a.timestamp
            ) ORDER BY a.timestamp DESC), '[]'::jsonb)
            FROM (
                SELECT * FROM public.admin_audit_log ORDER BY timestamp DESC LIMIT p_limit
            ) a
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- Function permissions: only authenticated roles may execute;
-- every function self-enforces is_admin internally.
-- ============================================
REVOKE ALL PRIVILEGES ON FUNCTION fine_user(UUID, INTEGER, TEXT) FROM PUBLIC;
REVOKE ALL PRIVILEGES ON FUNCTION reward_user(UUID, INTEGER, TEXT) FROM PUBLIC;
REVOKE ALL PRIVILEGES ON FUNCTION get_admin_users() FROM PUBLIC;
REVOKE ALL PRIVILEGES ON FUNCTION get_audit_log(INTEGER) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION fine_user(UUID, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION reward_user(UUID, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_admin_users() TO authenticated;
GRANT EXECUTE ON FUNCTION get_audit_log(INTEGER) TO authenticated;