-- ============================================
-- Migration: Add users, badges, and admin_audit_log tables
-- Date: 2026-10-24
-- Purpose: Core economy platform foundation for admin panel
-- ============================================

-- Create admin_audit_log table (for tracking transparency)
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES public.users(id),
    action_type TEXT CHECK (action_type IN ('fine', 'reward', 'freeze_canvas', 'override', 'ban_user')),
    description TEXT,
    target_type TEXT CHECK (target_type IN ('user', 'color', 'canvas')),
    target_id VARCHAR(50) NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_timestamp ON public.admin_audit_log(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_admin ON public.admin_audit_log(admin_id);


-- Create badges table (user behavior tracking)
CREATE TABLE IF NOT EXISTS public.badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id),
    badge_type TEXT CHECK (badge_type IN ('positive', 'negative')),
    badge_name TEXT NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    assigned_by UUID REFERENCES public.users(id)
);

CREATE INDEX IF NOT EXISTS idx_badges_user_id ON public.badges(user_id);
CREATE INDEX IF NOT EXISTS idx_badges_created_at ON public.badges(created_at DESC);


-- Add is_admin column to users table (if not exists)
-- NOTE: guard must be schema-qualified — auth.users has a `role` column
-- (and other same-named columns), so an unqualified table_name match can
-- make the guard fire against the wrong table and skip the ALTER (ticket 007).
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'is_admin'
    ) THEN
        ALTER TABLE public.users ADD COLUMN is_admin BOOLEAN DEFAULT FALSE;
    END IF;
END $$;


-- Add balance column to users table (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'balance'
    ) THEN
        ALTER TABLE public.users ADD COLUMN balance NUMERIC DEFAULT 1000;
    END IF;
END $$;


-- Add role column to users table (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'role'
    ) THEN
        ALTER TABLE public.users ADD COLUMN role TEXT DEFAULT 'user';
    END IF;
END $$;


-- Security: admin_audit_log and badges are only ever written via
-- SECURITY DEFINER RPCs (see 20261207000001_admin_rpc_functions.sql).
-- Signed-in users must NOT get direct table access — revoked explicitly
-- to override Supabase's default privileges on the public schema.
REVOKE ALL PRIVILEGES ON public.admin_audit_log FROM PUBLIC, anon, authenticated;
REVOKE ALL PRIVILEGES ON public.badges FROM PUBLIC, anon, authenticated;
ALTER TABLE public.users OWNER TO postgres;
