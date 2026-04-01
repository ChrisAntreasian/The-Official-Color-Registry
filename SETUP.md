# Setup & Development Guide

Quick reference for running The Official Color Registry locally.

---

## Prerequisites

Before you start, make sure you have:

1. **Node.js v22.13.0+** - [Download](https://nodejs.org/)
2. **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop/)

---

## Installation

```bash
# Clone the repository (if needed)
git clone <repo-url>
cd Colors

# Install dependencies
npm install
```

---

## Starting the App

### Step 1: Start Docker Desktop

Make sure Docker Desktop is running. You can check in your system tray or run:

```bash
docker info
```

If not running, start it:
- **Windows**: Search for "Docker Desktop" in Start Menu
- **Mac**: Open Docker from Applications
- **Linux**: `sudo systemctl start docker`

### Step 2: Start Supabase

```bash
npx supabase start
```

First run will download Docker images (~2-3 minutes). Subsequent starts are fast (~10 seconds).

### Step 3: Start the Dev Server

```bash
npm run dev
```

### Step 4: Open the App

Visit **http://localhost:5173** in your browser.

---

## Stopping the App

```bash
# Stop the dev server
Ctrl+C

# Stop Supabase (optional - keeps database data)
npx supabase stop

# Stop Supabase and DELETE all data
npx supabase stop --no-backup
```

---

## Quick Reference

| Service | URL |
|---------|-----|
| **App** | http://localhost:5173 |
| **Supabase Studio** | http://127.0.0.1:54323 |
| **Mailpit (Auth Emails)** | http://127.0.0.1:54324 |
| **REST API** | http://127.0.0.1:54321/rest/v1 |

---

## Common Commands

### Development

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run check        # TypeScript type check
```

### Supabase

```bash
npx supabase start   # Start local Supabase
npx supabase stop    # Stop Supabase
npx supabase status  # Check service status
npx supabase db reset # Reset database (runs all migrations fresh)
```

---

## Testing Authentication Locally

1. Go to http://localhost:5173/login
2. Enter any email and password
3. Check **Mailpit** at http://127.0.0.1:54324 for confirmation emails
4. Click the link in the email to complete auth

---

## Troubleshooting

### "Connection refused" or "fetch failed"

Supabase isn't running. Start Docker Desktop, then:
```bash
npx supabase start
```

### "Docker Desktop is a prerequisite"

Docker isn't running. Start Docker Desktop and wait 30-60 seconds.

### Database changes not showing

Reset the database:
```bash
npx supabase db reset
```

### Port already in use

Stop existing services:
```bash
npx supabase stop
npx supabase start
```

### 404 GET /dev-sw.js

This is harmless - it's from a browser extension or dev tools looking for a service worker. Can be safely ignored.

---

## Environment Variables

The `.env` file is pre-configured for local development:

```env
PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

For production, replace with your Supabase project credentials.
