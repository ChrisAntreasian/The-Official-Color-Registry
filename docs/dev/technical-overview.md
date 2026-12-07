# Technical Overview

## Application Summary

The Official Color Registry is a SvelteKit application where users can claim hex colors, name them, and eventually trade them through a marketplace.

## Current Architecture

- Frontend and routing are handled by SvelteKit.
- Styling is done with Tailwind CSS v4.
- Authentication and database access are handled through Supabase.
- Local development uses the Supabase CLI backed by Docker.

## Main Functional Areas

- authentication and session-aware layout state
- color picker and claiming workflow
- color detail and naming workflow
- gallery and profile browsing
- marketplace foundation and listing data model

## Data Model Summary

Core entities:

- `users`
- `colors`
- `transactions`
- `listings`

Database behavior also relies on SQL functions for core workflows such as claiming colors and renaming colors.

## Current Quality Baseline

- SvelteKit route files have been updated to current Svelte 5 / SvelteKit expectations.
- Route server loads have meaningful test coverage.
- Browser/component tests exist for key interaction surfaces.
- `npm run check` is expected to stay clean.

## Important Development Principle

This app should evolve by strengthening the foundation first. Features that affect pricing, ownership, moderation, or account state should be planned as backend-enforced capabilities with targeted tests and docs before larger feature expansion.
