# The Official Color Registry Workspace Instructions

This repository should be changed deliberately. Prefer small, reviewable changes that keep product behavior, data integrity, and documentation aligned.

## Core Expectations

- Preserve current architecture choices unless there is a clear product or maintenance reason to change them.
- Prefer backend-first enforcement for security-sensitive or privileged behavior.
- Keep changes typed, testable, and documented.
- Do not ship database or auth changes without considering migrations, access control, and rollback impact.
- Prefer additive changes over destructive rewrites.

## Feature Delivery Standard

For any non-trivial feature or refactor:

1. Clarify the scope and identify affected routes, components, database objects, and docs.
2. Decide whether the feature needs:
   - database changes
   - server-side enforcement
   - tests
   - docs updates
   - an admin surface
3. Implement the smallest complete slice that is still production-worthy.
4. Validate with the most relevant checks available.

## Testing Standard

- Maintain reasonable coverage for implemented behavior.
- Prefer server-load and utility tests for stable business logic.
- Add browser/component tests when behavior is primarily interactive.
- If a bug is fixed, add a regression test when practical.

## Documentation Standard

- Update docs in `docs/dev/` when setup, architecture, behavior, or developer workflow changes.
- Record important product or technical decisions in `docs/dev/notes/` when they would help future sessions.

## Admin And Moderation Rule

If a feature affects pricing, ownership, balances, account state, moderation, or other privileged actions, explicitly consider whether it needs:

- an admin-only backend path
- an audit trail
- a corresponding admin page or admin workflow

## Quality Bar

- Keep SvelteKit and Svelte 5 patterns current.
- Keep `npm run check` passing.
- Avoid introducing `any` unless there is no practical typed alternative.
- Prefer clear names and explicit intent over clever shortcuts.
