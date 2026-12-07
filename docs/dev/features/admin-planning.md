# Admin Panel

## Current state (ticket 004, 2026-12-07)

The `/admin` dashboard is wired to real data via the admin RPCs from
`supabase/migrations/20261207000001_admin_rpc_functions.sql`. It renders only
through RPCs — there are no direct table reads in `src/routes/admin/` except the
layout guard's `is_admin` lookup.

## Routes and enforcement

- `src/routes/admin/+layout.server.ts` — server-side guard for every `/admin`
  route: no session → redirect `/login`; signed-in non-admin → `error(403)`.
  It reads `public.users.is_admin` directly; this is the only allowed direct
  table read in the admin routes.
- `src/routes/admin/+page.server.ts` — `load` calls `get_admin_users` and
  `get_audit_log` (limit 50). RPC failures (including "migration not applied")
  are surfaced to the page as error banners, never silently rendered as empty
  data. `actions` implement `fine` and `reward`: input validation (UUID target,
  positive whole-number amount, required reason) then `fine_user` /
  `reward_user` RPC, then an audit-log reload.

## Authorization model

Server-enforced at two layers, by design:

1. The layout guard (session + `is_admin`).
2. Each RPC self-checks `auth.uid()` + `is_admin` and writes `admin_audit_log`
   server-side (`SECURITY DEFINER`). The audit trail is never written from
   client or route code.

## UI

Svelte 5 runes; Fine/Reward cards are `use:enhance` forms posting to the
page actions. Success keeps the default enhance behavior (reset +
`invalidateAll`, which re-runs `load`); failure keeps field values and shows
the error message.

## Dependencies / gotchas

- The RPCs exist in SQL only until the user applies migrations; live end-to-end
  verification is blocked on that (ticket 003 is user-gated). Verified via unit
  tests with mocks (`src/routes/admin/page.server.test.ts`).
- `src/lib/test/supabase-query.ts` supports RPC mocking via the second
  argument to `createSupabaseMock` (a `Record<rpcName, { data, error }>`).
- Out of scope for now: badge assignment UI (needs badge RPCs), freezing canvas
  access (Phase 2, see `color-economy.md`), removing the redundant
  `fineUser`/`rewardUser` wrappers in `src/lib/admin.ts`.
