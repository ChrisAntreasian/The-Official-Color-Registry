-- ============================================
-- Migration: Heal public.users.role missing column (ticket 007)
-- Date: 2026-12-08
-- Purpose: The original "add role column if not exists" guard in
--          20261024000001 was not schema-qualified, so on Supabase
--          installs where auth.users.role exists, the guard matched and
--          the ALTER TABLE public.users ADD COLUMN role was skipped.
--          This migration adds the column on databases where it was
--          skipped (e.g. any DB created before the guard fix).
--          Idempotent; safe on fresh resets (no-op — the fixed guard in
--          20261024000001 already created the column).
-- ============================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'role'
    ) THEN
        ALTER TABLE public.users ADD COLUMN role TEXT DEFAULT 'user';
    END IF;
END $$;

-- Backfill any NULL roles (e.g. column added without default by a prior fix)
UPDATE public.users SET role = 'user' WHERE role IS NULL;