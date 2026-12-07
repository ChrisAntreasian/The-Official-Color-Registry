---
name: colors-feature-delivery
description: "Use when: planning or implementing features for The Official Color Registry, adding admin capabilities, changing auth or database behavior, adding routes or UI workflows, improving maintainability, updating technical docs, or deciding required tests and admin pages for a feature."
---

# Colors Feature Delivery

Use this skill when working on product features, admin functionality, schema changes, or significant app behavior in this repository.

## Objective

Introduce features in a way that keeps the app maintainable, testable, documented, and secure.

## Required Workflow

### 1. Scope The Change

Before editing code, identify:

- affected routes and components
- affected database tables, functions, and migrations
- affected docs
- user-facing behavior changes
- whether the feature is admin-sensitive

### 2. Check If The Feature Needs An Admin Path

Ask whether the feature touches any of the following:

- user account state
- balances or pricing
- ownership or transfer rules
- moderation or content overrides
- reserved or disabled resources

If yes, explicitly decide whether the feature needs an admin page, an admin-only endpoint/RPC, or both.

### 3. Backend Before UI For Privileged Features

For privileged or sensitive features:

- define the permission model first
- implement server-side enforcement first
- avoid relying on client checks for protection
- consider audit logging for admin actions

### 4. Testing Checklist

For each feature, decide the smallest useful set of tests:

- utility tests for pure logic
- server-load tests for route data behavior
- browser/component tests for important interaction branches
- regression tests for bug fixes

Do not aim for maximal test count. Aim for meaningful coverage of failure-prone behavior.

### 5. Documentation Checklist

Update `docs/dev/` when relevant:

- setup or run instructions change
- architecture or data flow changes
- new feature behavior is introduced
- admin workflows or permissions change

Add a short note in `docs/dev/notes/` when the decision or discussion would help future sessions.

## Repository-Specific Standards

- Keep `npm run check` passing.
- Prefer minimal, explicit migrations.
- Keep route tests near route files when practical.
- Use Svelte 5 and current SvelteKit conventions.
- Maintain reasonable coverage for implemented features before moving on to larger roadmap items.
- Do not start marketplace expansion until the underlying feature foundation is stable.

## Admin Feature Guidance

For admin features, prefer this sequence:

1. define role model and permissions
2. define database changes and audit requirements
3. define admin-only server operations
4. define admin UI and workflow
5. add targeted tests and docs

## Deliverable Shape

For substantial work, aim to leave behind:

- code changes
- tests for the changed behavior
- updated docs when behavior or workflow changed
- a note or planning document if the work opened future decisions
