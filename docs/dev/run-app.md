# Run The App

## Prerequisites

- Node.js 22.13.0 or newer
- Docker Desktop running
- project dependencies installed with `npm install`

## Start Sequence

1. Start Docker Desktop.
2. Start local Supabase:

```powershell
npx supabase start
```

3. Start the SvelteKit dev server:

```powershell
npm run dev
```

4. Open the app at `http://localhost:5173`.

## Validation Commands

```powershell
npm run check
npm run test:unit
```

## Common Local URLs

- App: `http://localhost:5173`
- Supabase Studio: `http://127.0.0.1:54323`
- Mailpit: `http://127.0.0.1:54324`

## Notes

- If the dev server works but auth or data calls fail, check that Supabase is actually running.
- If type or route issues appear, run `npm run check` before assuming the app is broken.
