# The Official Color Registry — Economy & Admin Overview

**Created**: 2026-12-07 (overnight session synthesis)
**Audience**: contributors, future sessions
**Companion docs**: `features/color-economy.md` (original planning), `notes/admin-panel-first.md` (decisions)

---

## 1. The Economy As It Stands

### Currency & wallets
- Single soft currency; every user gets a starting balance of **1000** (granted by the
  `handle_new_user` trigger in `supabase/migrations/001_initial_schema.sql`).
- Wallets live in `public.users.balance` with a `balance >= 0` CHECK constraint — users can
  never go negative through normal play.
- All money movement is server-side via `SECURITY DEFINER` Postgres functions
  (`claim_color`, `buy_color`, `list_color_for_sale`, `remove_listing`, `expire_rentals`),
  so clients can't forge balances. Every movement writes a row to `public.transactions`.

### Price tiers (fixed, `get_color_price()` in migration 001)
| Tier | Price | Examples |
|------|-------|----------|
| Legendary | 1000 | `000000`, `FFFFFF` |
| Primary | 750 | `FF0000`, `00FF00`, `00FF00`... |
| Secondary / memorable / pattern | 500 | `FFFF00`, `C0FFEE`, `BADA55`, `123456` |
| Repeating (AABBCC) | 300 | `FF00AA`-style pairs |
| Default | 100 | everything else (~99.99% of the space) |

### What you can do with a color
1. **Claim** an unowned hex (pay tier price, become owner).
2. **Name** it (≤100 chars; owner or valid renter).
3. **List for sale or rent** (`public.listings`, one active listing per color —
   `unique_active_listing`).
4. **Buy** from the market; sellers receive the price.
5. **Rent** with expiry (`colors.is_rented`, `rental_expires`; `expire_rentals()` sweeps).

### Ledger
`public.transactions` is append-only history (`claim | buy | sell | rent`) and is the raw
material for future statements, leaderboards, and tax ideas.

### Known economy gaps (honest list)
- **Fixed prices only** — no scarcity signal beyond the tier table; popular colors never rise.
- **No sink** — money only flows user→user (or user→registry on claim, which is retired from
  circulation). There is nothing to *spend* money on besides colors, so long-term inflation
  pressure is one-directional: claims remove money, but nothing re-injects it except admin
  rewards.
- **Rentals are passive** — no rental income split, no auto-renew.
- **No taxes/fees** on sales.

---

## 2. Admin Features (Built / In Flight As Of This Doc)

Decision record: single **Admin** role, full financial control, user-reporting + manual
review (no auto-censorship), everything audit-logged. Backend-first enforcement.

### Shipped or landed this cycle
| Piece | Where | Status |
|-------|-------|--------|
| `is_admin`, `role`, `balance` columns on `users` | migration `20261024000001` | written; **awaiting `supabase db push`** |
| `badges` table (positive/negative behavior marks) | migration `20261024000001` | written; awaiting push |
| `admin_audit_log` table (fine/reward/freeze/override/ban actions) | migration `20261024000001` | written; awaiting push |
| Typed admin utilities (`calculateBadgeEconomicEffect`, fine/reward/freeze stubs, audit helpers) | `src/lib/admin.ts` + unit tests | fixed & tested (ticket 001, PR #1) |
| `/admin` route with server-side guard (redirect→/login, 403 for non-admins) | `src/routes/admin/+layout.server.ts` | done (ticket 002, PR #2) |
| Admin dashboard UI (balances monitor, fine/reward buttons, audit log view) | `src/routes/admin/+page.svelte` | UI done, wiring = ticket 004 |
| RPCs `fine_user`, `reward_user`, `get_admin_users`, `get_audit_log` with in-SQL `is_admin` checks | migration `004_admin_*` | ticket 003 (PR #3) |

### Badge economics (from `src/lib/admin.ts`)
Positive: Moderator +50, Advocate +75, Community Member +25, Early Adopter +30, Bug Reporter +40.
Negative: Bad Actor −100, Harasser −150, Spammer −75, Scammer −200.
Unknown badge names now safely yield **0** (the original sign bug — positive badges deducting
money — was fixed in ticket 001).

### Enforcement posture
- Client checks are UX only; every privileged mutation must be a Postgres function that
  re-checks `is_admin` (or ownership) itself — per `.github/skills/colors-feature-delivery`.
- Every admin action writes `admin_audit_log` (who, what, target, when).

---

## 3. Proposed Economy Expansions

Ordered by (value ÷ effort):

1. **Sales tax / listing fee (5–10%)** — a sink; funds admin rewards so rewards aren't pure
   inflation. One-line change inside `buy_color` + audit-log the tax revenue.
2. **Dynamic rarity pricing** — extend `get_color_price()` with a multiplier from
   `transactions` volume per hex; or simpler: "claimed in last 24h" surcharges. Makes the
   tier table feel alive without an auction system.
3. **Daily stipend / login drip** — small recurring credit (e.g. 25/day) capped by balance;
   keeps new users in play. Pairs with the `Bad Actor`/`Spammer` badges as an anti-abuse knob.
4. **Badge reputation tiers** — net badge score unlocks perks (naming rights on premium
   colors, gallery featured slot, lower rental cut) instead of raw balance swings. Softens
   the "admin takes money" feel.
5. **Escrow & dispute refunds** — admin `refund` action type on transactions; buyers of
   scams get made whole from a platform pool funded by the tax in (1).
6. **Auctions (post-MVP per planning doc)** — `listings` already has `expires_at`; add
   bid rows + anti-sniping extension. The interest/fee mechanic discussed in
   `notes/admin-panel-first.md` fits here.
7. **Rent as income** — renters pay owners directly (currently rent is platform-mediated);
   owners of popular colors earn passive income = a real sink/source loop.
8. **Seasonal color events** — e.g. "Golden October": tier re-pricing for a hex family,
   double-reward badges. Cheap to run because pricing is a function, not stored state.

---

## 4. Proposed Drawing Application ("The Canvas")

Goal from planning docs: users **draw with colors they own**. Prototype tracked as
ticket 005; server enforcement is Phase 2 per `features/color-economy.md`.

### Core loop
Pick colors you own → paint them on a canvas → save/publish → others see a gallery of
uniquely-colored artwork (colors you don't own render as locked/gray placeholders — a
soft advertisement for claiming them).

### MVP toolset (deliberately small)
- **Brush** (size 1–32, hardness fixed) — the only drawing tool.
- **Eraser** — restores canvas background (transparent or white).
- **Color picker** — two palettes: *owned colors* (enabled) and *all colors* (visible but
  locked with a "Claim this color" affordance linking to `/picker`).
- **Clear canvas** (with confirm), **Undo/Redo** (stroke stack, ~50 deep).
- **Save** — persist to user's canvas record; autosave every few seconds.

### Layers (simple, not Photoshop)
- **3 layer slots** per canvas: background (auto = white), paint, accent.
- Each layer: visible toggle + opacity slider. Compositing is just ordered
  `globalAlpha` draws — no per-pixel layer math.

### Canvas modes (from planning decisions)
- **Public**: appears in the gallery feed.
- **Private**: only the owner sees it. Server-enforced later; the prototype can ship
  private-only.

### Ownership enforcement (Phase 2, server-side)
- Save payload = strokes + owned hexes used. A `save_canvas` Postgres function verifies
  every non-background hex ∈ user's owned/rented colors before persisting; violations
  are dropped stroke-by-stroke and logged (feeds the report/review moderation flow).
- Admin `freeze_canvas` action (already stubbed in `admin.ts`) blocks saves for a
  frozen user — this is where the admin economy and the drawing app meet.

### Data sketch
```
canvases(id, user_id, title, is_public, width, height, strokes JSONB, updated_at)
```
One row per canvas, strokes as JSONB (`{hex, size, points[], layer}`) — no raster storage,
tiny rows, easy re-render, trivially undoable. Raster export (PNG download) is client-side
via an offscreen canvas when needed.

### What the prototype (ticket 005) does vs. doesn't
- **Does**: `/draw` route, login-gated, canvas painting with owned-color palette from the
  real ownership query, brush/eraser/clear/undo, in-memory save.
- **Doesn't** (follow-up tickets): persistence, layers UI, server-side stroke validation,
  gallery feed, freeze enforcement, PNG export.

---

## 5. Session Ledger (what happened overnight 2026-12-07)

| Ticket | Outcome | PR | Highlights |
|--------|---------|----|------------|
| 001 fix admin lib + badge bug | done | #1 (base: main) | typed client injection; sign bug fixed; +6 tests |
| 002 admin UI into routes | done | #2 (base: ticket/001 — stacked) | real `/admin` guard (login redirect / 403); `src/app/` deleted; check → 0 errors |
| 003 admin RPC migration | done | #3 (base: main) | 4 SECURITY DEFINER RPCs with in-SQL `is_admin` checks; permissive grants revoked |
| 004 wire dashboard to RPCs | done | #4 (base: ticket/002 — stacked; contains 001–003) | dashboard load+actions via RPC; 16 files / 106 tests |
| 005 drawing prototype | done | #5 (base: main) | `/draw` canvas, owned-color palette, brush/eraser/clear/undo; 15 files / 86 tests on its base |

**Recommended merge order** (stacked branches):
1. **#1** → main
2. **#2** (base is #1's branch) → main
3. **#4** (base is #2's branch; it already contains #3's migration merged in) → main
4. **#3**: close as *superseded* — its content rides along in #4. (If you'd rather merge #3
   separately first, expect one small `database.types.ts` formatting conflict with #4.)
5. **#5** is independent — merge anytime.

**Human gates remaining**:
- Review/merge the PRs above (merge order matters; details in each ticket's `## Report`).
- Start Docker Desktop, then apply migrations in timestamp order:
  `20261024000001_add_users_badges_and_admin_audit.sql` then
  `20261207000001_admin_rpc_functions.sql` (`npx supabase migration up` / `supabase db push`).
- Promote your account: `update public.users set is_admin = true where email = '…';`
- Regenerate `src/lib/database.types.ts` via `supabase gen types` once a live DB exists
  (current file is hand-maintained and will drift).

**Suggested follow-up tickets** (collected from worker reports):
- Badge RPCs (`assign_badge` / `revoke_badge`) — `admin.ts` stubs still bypass RPCs.
- Remove now-redundant `fineUser`/`rewardUser` wrappers in `src/lib/admin.ts`.
- Lint cleanup: `argsIgnorePattern: '^_'` in eslint flat config; repo-wide prettier debt.
- Drawing app Phase 2: canvas persistence, layers UI, server-side stroke validation,
  gallery feed, freeze enforcement (spec in §4 above).