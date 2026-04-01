# The Official Color Registry

A web app where users can own, name, and trade hex colors using in-game currency.

## Tech Stack

- **Frontend**: SvelteKit + TypeScript
- **Styling**: Tailwind CSS v4
- **Backend**: Supabase (Auth, Postgres, Row Level Security)
- **Local Dev**: Supabase CLI + Docker

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v22.13.0+
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Docker Desktop

Make sure Docker Desktop is running before starting Supabase.

### 3. Start Local Supabase

```bash
npx supabase start
```

This will:
- Pull Docker images (first time only)
- Start Postgres, Auth, Storage, and other services
- Automatically run migrations from `supabase/migrations/`

### 4. Start the Dev Server

```bash
npm run dev
```

App runs at: **http://localhost:5173**

---

## Local Services

| Service | URL | Description |
|---------|-----|-------------|
| **App** | http://localhost:5173 | SvelteKit application |
| **Supabase Studio** | http://127.0.0.1:54323 | Database admin UI |
| **Mailpit** | http://127.0.0.1:54324 | Email inbox (catches auth emails) |
| **REST API** | http://127.0.0.1:54321/rest/v1 | Supabase REST endpoint |
| **Database** | postgresql://postgres:postgres@127.0.0.1:54322/postgres | Direct Postgres connection |

---

## Commands Reference

### Development

```bash
# Start the dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run check
```

### Supabase

```bash
# Start local Supabase (requires Docker)
npx supabase start

# Stop local Supabase
npx supabase stop

# Check status of running services
npx supabase status

# Reset database (drops all data, re-runs migrations)
npx supabase db reset

# Create a new migration
npx supabase migration new <migration_name>

# View migration history
npx supabase migration list

# Generate TypeScript types from database schema
npx supabase gen types typescript --local > src/lib/database.types.ts
```

### Docker

```bash
# Check if Docker is running
docker info

# View Supabase containers
docker ps --filter "name=supabase"

# View container logs
docker logs supabase_db_Colors
```

---

## Configuration

### Environment Variables

The `.env` file contains Supabase connection details:

```env
# Local development (default)
PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...

# Production (replace with your Supabase project values)
# PUBLIC_SUPABASE_URL=https://your-project.supabase.co
# PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

### App Configuration

Game settings are in `src/lib/config.ts`:

```typescript
export const APP_CONFIG = {
  APP_NAME: 'The Official Color Registry',
  STARTING_BALANCE: 1000,        // Coins new users receive
  BASE_COLOR_PRICE: 100,         // Cost to claim a color
  RENTAL_DURATION_MINUTES: 30,   // How long rentals last
  MAX_NAME_LENGTH: 100,          // Max characters for color names
};
```

Premium color pricing is also defined there (special patterns like `#000000`, `#FFFFFF`, `#C0FFEE` cost more).

---

## Database

### Migrations

Migrations live in `supabase/migrations/`:

| File | Description |
|------|-------------|
| `001_initial_schema.sql` | Users, colors, transactions tables + RLS policies |
| `002_marketplace_functions.sql` | Buy/sell/listing functions |

To add a new migration:

```bash
npx supabase migration new add_leaderboard
# Edit the file in supabase/migrations/
npx supabase db reset  # Apply it locally
```

### Key Tables

- **users** - User profiles (id, username, balance, created_at)
- **colors** - Owned colors (hex, owner_id, name, claimed_at)
- **transactions** - Transaction history (type, amount, color_hex)
- **listings** - Marketplace listings (color_hex, price, seller_id)

### Useful Queries

Open Supabase Studio at http://127.0.0.1:54323 and use the SQL Editor:

```sql
-- View all users
SELECT * FROM users;

-- View all owned colors
SELECT * FROM colors WHERE owner_id IS NOT NULL;

-- View marketplace listings
SELECT l.*, c.name as color_name, u.username as seller_name
FROM listings l
JOIN colors c ON l.color_hex = c.hex
JOIN users u ON l.seller_id = u.id
WHERE l.sold_at IS NULL;

-- Give yourself coins (replace user_id)
UPDATE users SET balance = balance + 10000 WHERE id = 'your-user-id';
```

---

## Project Structure

```
Colors/
├── src/
│   ├── lib/
│   │   ├── components/     # Svelte components
│   │   │   ├── Header.svelte
│   │   │   ├── ColorCard.svelte
│   │   │   └── ColorPicker.svelte
│   │   ├── utils/          # Helper functions
│   │   │   └── color.ts    # Color conversion utilities
│   │   ├── config.ts       # App configuration
│   │   ├── types.ts        # TypeScript interfaces
│   │   ├── supabase.ts     # Supabase client helpers
│   │   └── database.types.ts
│   ├── routes/
│   │   ├── +layout.svelte  # Root layout
│   │   ├── +page.svelte    # Home page
│   │   ├── login/          # Authentication
│   │   ├── picker/         # Color picker
│   │   ├── gallery/        # Browse all colors
│   │   ├── color/[hex]/    # Color detail page
│   │   ├── dashboard/      # User dashboard
│   │   ├── market/         # Marketplace
│   │   └── user/[username]/ # User profiles
│   ├── hooks.server.ts     # Auth middleware
│   └── app.d.ts            # Type definitions
├── supabase/
│   ├── config.toml         # Supabase local config
│   └── migrations/         # Database migrations
├── .env                    # Environment variables
└── package.json
```

---

## Authentication Flow

1. User enters email at `/login`
2. Supabase sends a magic link email
3. Locally, emails are caught by **Mailpit** at http://127.0.0.1:54324
4. Click the link to authenticate
5. User is redirected to `/dashboard`

---

## Common Issues

### "Docker Desktop is a prerequisite"

Make sure Docker Desktop is running. On Windows, you can start it with:
```powershell
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```
Wait 30-60 seconds for it to fully initialize.

### "Cannot find Supabase client"

Check that `.env` has the correct values and restart the dev server.

### Database changes not showing

Run `npx supabase db reset` to drop and recreate the database with fresh migrations.

### Port already in use

Stop any existing Supabase instance:
```bash
npx supabase stop
npx supabase start
```

---

## Deployment

### Deploy to Vercel

1. Push to GitHub
2. Connect repo to Vercel
3. Add environment variables in Vercel dashboard:
   - `PUBLIC_SUPABASE_URL`
   - `PUBLIC_SUPABASE_ANON_KEY`

### Deploy to Supabase (Production)

1. Create a project at [supabase.com](https://supabase.com)
2. Link your local project:
   ```bash
   npx supabase link --project-ref your-project-ref
   ```
3. Push migrations:
   ```bash
   npx supabase db push
   ```
4. Update `.env` with production credentials

---

## License

MIT
