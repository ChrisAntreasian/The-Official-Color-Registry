# Drawing app prototype (`/draw`) — client-only Phase 1

Date: 2026-12-07 (ticket 005)

## What shipped

- New route `/draw` (`src/routes/draw/`): page-server load redirects anonymous users
  to `/login` and loads the signed-in user's owned colors via
  `colors.select('*').eq('owner_id', user.id)` — the same ownership query shape as
  the dashboard (there is no `user_colors` table; ownership lives on
  `public.colors.owner_id`).
- `+page.svelte` is a Svelte 5 runes client-side painting prototype: pointer-event
  brush painting, eraser (paints the white background), 3 brush-size presets,
  clear (with confirm), and stroke-granularity undo (ImageData snapshot stack,
  capped at 20). The palette renders only the user's owned hexes — no hardcoded
  palette. Zero owned colors renders an empty-palette state linking to `/picker`.

## Deliberate limitations (locked decisions, not oversights)

- **Brush/color access is client-only in this phase.** A user could tamper with
  the client palette; this is accepted for the prototype. The eventual model is
  locked in `docs/dev/notes/admin-panel-first.md` ("Server enforces
  brush/color ownership — Option A"); see Phase 2 in
  `docs/dev/features/color-economy.md`. Server-enforced stroke validation
  (RPC/table checking ownership per stroke) needs a follow-up ticket when
  Phase 2 starts.
- **Nothing persists.** Drawings live in the page only; the `canvas_sessions`
  table stays planned, not built. No DB migrations were added.
- No admin canvas-freeze enforcement, no public/private modes, no export/share.
