# The Official Color Registry 🎨

> An app where users own, name, and trade hex colors

---

## 1. Product Overview

### Vision
A playful marketplace where every hex color can be owned and named. Users collect colors, give them ridiculous names, and trade with others. The gallery becomes a community-driven art piece of creatively named colors.

### Core Experience
1. **Browse** → Explore the 16.7M possible hex colors via a picker
2. **Claim/Buy** → Purchase permanent ownership or rent temporarily
3. **Name** → Give your color a custom name (the fun part!)
4. **Trade** → Sell or swap colors with other users
5. **Discover** → Browse the gallery of hilariously named colors

---

## 2. Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Frontend** | SvelteKit | Fast, modern, great DX |
| **Styling** | Tailwind CSS v4 | Rapid UI development |
| **Backend/DB** | Supabase | Auth, Postgres DB, Realtime, easy setup |
| **Hosting** | Vercel | Perfect for SvelteKit, free tier |

---

## 3. Key Decisions

| Decision | Choice | Notes |
|----------|--------|-------|
| **Base color price** | 100 coins | All colors start equal |
| **Premium colors** | 500-1000 coins | `#000000`, `#FFFFFF`, `#123456`, `#ABCDEF`, pure primaries (`#FF0000`, etc.) |
| **Starting balance** | 1000 coins | Enough to buy 10 basic colors or 1-2 premium |
| **Name max length** | 100 chars | A phrase or prose, long sentence or two shorter ones |
| **Profanity filter** | Light-touch | Block slurs/hate, allow mild humor ("Shitty Beige" = OK) |
| **Rental duration** | 30 minutes | Quick, cheap, fun for temporary naming |
| **Rental price** | 10-20 coins | Low barrier for temporary fun |

---

## 4. Data Model

```
┌─────────────────┐       ┌─────────────────────┐       ┌──────────────────┐
│     users       │       │       colors        │       │   transactions   │
├─────────────────┤       ├─────────────────────┤       ├──────────────────┤
│ id (uuid) PK    │──────<│ owner_id (uuid) FK  │       │ id (uuid) PK     │
│ email           │       │ hex (text) PK       │       │ color_hex FK     │
│ username        │       │ name (text)         │       │ from_user FK     │
│ balance (int)   │       │ is_rented (bool)    │       │ to_user FK       │
│ created_at      │       │ rental_expires (ts) │       │ price (int)      │
│ updated_at      │       │ price (int)         │       │ type (enum)      │
└─────────────────┘       │ for_sale (bool)     │       │ created_at       │
                          │ is_premium (bool)   │       └──────────────────┘
                          │ created_at          │
                          │ named_at            │
                          └─────────────────────┘
                                  │
                                  │        ┌──────────────────┐
                                  └───────>│     listings     │
                                           ├──────────────────┤
                                           │ id (uuid) PK     │
                                           │ color_hex FK     │
                                           │ seller_id FK     │
                                           │ price (int)      │
                                           │ type (enum)      │
                                           │ created_at       │
                                           │ expires_at       │
                                           └──────────────────┘
```

### Enums
- **transaction_type**: `claim`, `buy`, `sell`, `rent`
- **listing_type**: `sale`, `rental`

---

## 5. Premium Color Rules

Colors priced higher than the base 100:

| Pattern | Examples | Price |
|---------|----------|-------|
| Pure black/white | `#000000`, `#FFFFFF` | 1000 |
| Pure primaries | `#FF0000`, `#00FF00`, `#0000FF` | 750 |
| Pure secondaries | `#FFFF00`, `#FF00FF`, `#00FFFF` | 500 |
| Sequential patterns | `#123456`, `#ABCDEF` | 500 |
| Repeating patterns | `#AABBCC`, `#112233` | 300 |
| Memorable | `#DECADE`, `#C0FFEE`, `#BADA55` | 500 |

---

## 6. Page Structure

```
/                       → Landing page + featured colors
/login                  → Auth (login/signup)
/picker                 → Color picker + claim flow
/gallery                → Browse all named colors
/color/[hex]            → Individual color page
/user/[username]        → User profile + their colors
/market                 → Colors for sale/trade
/dashboard              → Your colors, balance, listings
```

---

## 7. Feature Breakdown

### Phase 1: Foundation 🏗️
*Get the basics working end-to-end*

- [ ] User Auth (Supabase)
- [ ] Color Picker component
- [ ] Color Status Check (owned/available)
- [ ] Claim Color flow
- [ ] Name Color (owner only)
- [ ] User Profile page
- [ ] Dashboard with owned colors

### Phase 2: Economy 💰
*Add currency and trading*

- [ ] Wallet/Balance system
- [ ] Starting balance for new users
- [ ] Buy colors from others
- [ ] List colors for sale
- [ ] Rental system (30-min)
- [ ] Transaction history

### Phase 3: Discovery & Social 🖼️
*Make it fun and shareable*

- [ ] Color Gallery with grid
- [ ] Search/Filter colors
- [ ] Color detail pages
- [ ] Leaderboards
- [ ] Voting/Likes on names
- [ ] Social share cards

### Phase 4: Polish ✨
*Delight and retention*

- [ ] Notifications
- [ ] Color ownership history
- [ ] Achievements/badges
- [ ] Palette builder

---

## 8. Build Order

### Sprint 1: Project Setup ✅
- [x] Initialize SvelteKit project
- [x] Configure Tailwind CSS
- [x] Add Supabase packages
- [x] Create base layout and navigation
- [ ] Create Supabase project (YOU DO THIS)
- [ ] Configure environment variables (add your keys to .env)
- [ ] Deploy initial shell

### Sprint 2: Authentication ✅
- [x] Supabase auth integration
- [x] Login/Signup pages
- [x] Auth state management
- [x] Protected routes
- [x] User profile table setup

### Sprint 3: Color Picker & Claiming ✅
- [x] Build interactive color picker component
- [x] Hex input with validation
- [x] Color preview display
- [x] Check color availability (DB lookup)
- [x] Claim color flow (insert to DB)
- [x] Success/error states

### Sprint 4: Naming & Ownership ✅
- [x] Color detail page (/color/[hex])
- [x] Name editing (owner only)
- [x] Ownership display
- [x] User dashboard with owned colors
- [x] User profile page (/user/[username])

### Sprint 5: Gallery ✅
- [x] Gallery page with color grid
- [x] Pagination/infinite scroll
- [x] Color cards (hex, name, owner)
- [x] Sort options (newest, name, etc.)
- [x] Search functionality

### Sprint 6: Economy Basics ✅
- [x] Add balance to user model
- [x] Wallet display in header/dashboard
- [x] Starting balance for new users
- [x] List color for sale
- [x] Buy color transaction
- [x] Transaction history

### Sprint 7: Marketplace ✅
- [x] Market page with listings
- [x] Listing cards with buy button
- [x] Purchase flow with confirmation
- [x] Remove/update listings
- [x] Price validation

### Sprint 8: Rentals
- [ ] Rental listing type
- [ ] Rental duration (30 min)
- [ ] Expiry tracking
- [ ] Rental indicator on colors
- [ ] Cron/edge function to expire rentals

### Sprint 9: Polish & Social
- [ ] Responsive design pass
- [ ] Loading states & skeletons
- [ ] Error handling
- [ ] Toast notifications
- [ ] Social share cards
- [ ] Basic leaderboard

---

## 9. Environment Variables

```env
PUBLIC_SUPABASE_URL=your_supabase_url
PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 10. Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm test
```

---

## 11. Future Ideas

- Blockchain/NFT migration if demand exists
- Color palettes from owned colors
- Color auctions
- Daily/weekly featured colors
- Color "breeding" (mix two owned colors)
- Color families/collections
- API for developers
