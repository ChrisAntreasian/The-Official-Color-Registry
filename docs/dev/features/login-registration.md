# Login And Registration

## Current State

The app supports login and signup through Supabase Auth.

## User Flow

- users can create an account with email, password, and username
- users can sign in with email and password
- successful auth is expected to refresh app state through layout invalidation
- login can preserve a redirect target using the `redirectTo` query parameter

## Implementation Notes

- auth UI is in the login route
- profile data is associated with auth users through the app's `users` table
- the layout listens for auth state changes and invalidates app data when sessions change

## Important Quality Notes

- auth behavior should be tested both at the route UI level and, where relevant, at the layout/session integration level
- changes to auth redirect behavior should update docs and tests together
