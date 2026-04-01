# Testing Plan

This document outlines the testing strategy for The Official Color Registry.

## Current Test Coverage

We currently have:
- **E2E tests**: Basic Playwright test in `e2e/demo.test.ts`
- **Unit tests**: None yet

---

## Testing Stack

- **Unit/Component Tests**: [Vitest](https://vitest.dev/) (already configured)
- **Component Testing**: Vitest + `@testing-library/svelte`
- **E2E Tests**: [Playwright](https://playwright.dev/) (already configured)

---

## Unit Test Plan

### 1. Utility Functions (`src/lib/utils/`)

**File: `src/lib/utils/color.test.ts`**

| Function | Test Cases |
|----------|------------|
| `hexToRgb` | Valid hex, lowercase, uppercase, with/without # |
| `hexToHsl` | Pure colors (red, green, blue), grays, edge cases |
| `getContrastColor` | Light colors → dark text, dark colors → light text |
| `formatHex` | Adds # prefix, uppercases, handles existing # |
| `randomHex` | Returns valid 6-char hex string |
| `isValidHex` | Valid/invalid formats, edge cases |

**File: `src/lib/config.test.ts`**

| Function | Test Cases |
|----------|------------|
| `getColorPrice` | Base colors → 100, pure black → 1000, pure white → 1000 |
| `isPremiumColor` | Pattern recognition for #000000, #FFFFFF, #C0FFEE, etc. |
| Premium patterns | #123456 repeating, #AABBCC patterns |

### 2. Component Tests (`src/lib/components/`)

**File: `src/lib/components/ColorCard.test.ts`**

| Component | Test Cases |
|-----------|------------|
| `ColorCard` | Renders hex code, renders name if provided, shows owner |
| | Applies correct background color |
| | Links to correct color detail page |

**File: `src/lib/components/ColorPicker.test.ts`**

| Component | Test Cases |
|-----------|------------|
| `ColorPicker` | HSL sliders update hex preview |
| | Hex input validates format |
| | Random button generates valid hex |
| | Color picker emits correct hex on change |

**File: `src/lib/components/Header.test.ts`**

| Component | Test Cases |
|-----------|------------|
| `Header` | Shows login button when logged out |
| | Shows username/balance when logged in |
| | Navigation links work |

### 3. Database Function Tests (RPC)

These should be tested with a seeded test database:

**File: `tests/db/claim_color.test.ts`**

| Function | Test Cases |
|----------|------------|
| `claim_color` | Successfully claims unclaimed color |
| | Fails if color already claimed |
| | Fails if user has insufficient balance |
| | Deducts correct price from balance |
| | Creates transaction record |

**File: `tests/db/rename_color.test.ts`**

| Function | Test Cases |
|----------|------------|
| `rename_color` | Successfully renames owned color |
| | Fails if user doesn't own color |
| | Validates name length |
| | Allows clearing name (set to null) |

**File: `tests/db/marketplace.test.ts`**

| Function | Test Cases |
|----------|------------|
| `list_color_for_sale` | Lists color at specified price |
| | Fails if user doesn't own color |
| | Fails if already listed |
| `buy_color` | Transfers ownership |
| | Transfers funds |
| | Creates transaction records |
| | Removes listing |
| `remove_listing` | Removes own listing |
| | Fails if not owner |

### 4. API Route Tests

**File: `tests/routes/login.test.ts`**

| Route | Test Cases |
|-------|------------|
| `POST /login` | Successful login sets session |
| | Invalid credentials return error |
| | Rate limiting works |

---

## E2E Test Plan

**File: `e2e/auth.test.ts`**

| Flow | Test Cases |
|------|------------|
| Sign up | New user can create account |
| | Receives starting balance |
| | Username validation |
| Login | Existing user can log in |
| | Invalid password shows error |
| Logout | Session is cleared |

**File: `e2e/color-claiming.test.ts`**

| Flow | Test Cases |
|------|------------|
| Claim color | Pick a color, claim it, see in dashboard |
| | Balance is deducted |
| | Color shows in gallery with owner |
| Rename | Owner can rename color |
| | Name appears on color page |

**File: `e2e/marketplace.test.ts`**

| Flow | Test Cases |
|------|------------|
| List for sale | Owner lists color |
| | Appears in marketplace |
| Buy | User purchases listed color |
| | Ownership transfers |
| | Funds transfer |

---

## Implementation Priority

### Phase 1: Utility Functions (Low effort, high value)
1. `color.test.ts` - Pure functions, easy to test
2. `config.test.ts` - Pricing logic validation

### Phase 2: Component Tests (Medium effort)
1. `ColorCard.test.ts` - Simple display component
2. `Header.test.ts` - Auth state display
3. `ColorPicker.test.ts` - Interactive component

### Phase 3: Database Tests (Higher effort)
1. Set up test database helpers
2. `claim_color.test.ts` - Core functionality
3. `marketplace.test.ts` - Complex transactions

### Phase 4: E2E Tests (Highest effort)
1. Auth flows
2. Color claiming flow
3. Marketplace flow

---

## Running Tests

```bash
# Run unit tests
npm run test:unit

# Run unit tests in watch mode
npm run test:unit -- --watch

# Run with coverage
npm run test:unit -- --coverage

# Run E2E tests
npm run test:e2e

# Run specific test file
npm run test:unit -- src/lib/utils/color.test.ts
```

---

## Test Database Setup

For database function tests, we'll use:

```bash
# Reset test database with migrations
npx supabase db reset

# Or use a separate test project
npx supabase start --project-id colors-test
```

Consider creating a `supabase/seed.test.sql` with test fixtures.

---

## Next Steps

1. Create `src/lib/utils/color.test.ts` first (quick win)
2. Add test scripts to `package.json` if not present
3. Set up component testing with `@testing-library/svelte`
4. Create database test helpers
