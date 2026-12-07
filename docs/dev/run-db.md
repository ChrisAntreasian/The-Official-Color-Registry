# Run The Database

## Local Database Stack

The app uses local Supabase for development. That means Docker must be running before the database stack can start.

## Start Local Supabase

```powershell
npx supabase start
```

This starts the local services and applies migrations.

## Stop Local Supabase

```powershell
npx supabase stop
```

## Reset Local Database

Use this when schema or function changes need a clean replay of migrations:

```powershell
npx supabase db reset --local
```

## Useful Commands

```powershell
npx supabase status
npx supabase migration list
npx supabase migration new <name>
npx supabase gen types typescript --local > src/lib/database.types.ts
```

## Important Local URLs

- Postgres: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`
- Studio: `http://127.0.0.1:54323`

## Notes

- Database changes should usually be made through migrations, not ad hoc edits.
- If SQL function signatures change, regenerate the TypeScript database types afterward.
