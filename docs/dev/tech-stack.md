# Tech Stack

## Application Stack

- Svelte 5
- SvelteKit 2
- TypeScript
- Tailwind CSS v4
- Supabase Auth + Postgres

## Tooling

- Vite
- Vitest
- vitest-browser-svelte
- Playwright
- ESLint
- Prettier

## Local Infrastructure

- Supabase CLI
- Docker Desktop

## Why This Stack Works For The App

- SvelteKit provides simple route-driven architecture for app pages.
- Supabase covers auth, database, and SQL-backed business logic with a relatively small operational footprint.
- Vitest supports both server-side and browser/component coverage in one repo.
- Tailwind keeps UI work quick while the product is still evolving.

## Current Testing Model

- server tests for route loads and utility logic
- browser tests for interaction-heavy components and route UIs
