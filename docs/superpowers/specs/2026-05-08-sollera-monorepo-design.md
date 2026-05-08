# Sollera Monorepo Design Spec

## Overview

Sollera is an e-commerce marketplace with three user-facing apps (customer, admin, supplier) backed by a centralized API. All apps live in a single monorepo managed by Turborepo + Yarn workspaces, deployed on Vercel.

## Tech Stack

- **Runtime:** Node.js + TypeScript (strict)
- **Framework:** Next.js (App Router) for all 4 apps
- **Monorepo:** Turborepo + Yarn workspaces
- **Auth:** Clerk (3 roles: customer, supplier, admin)
- **Database:** PostgreSQL on Neon, accessed via Prisma
- **Deployment:** Vercel (one project per app)

## Architecture: Centralized API (Approach A)

All business logic and database access lives in `sollera-api`. The three frontend apps communicate with it via HTTP using a shared typed client (`@sollera/api-client`). No frontend app touches the database directly.

```
sollera (customer)     ──┐
sollera-admin          ──┼──→  sollera-api  ──→  Neon (PostgreSQL)
sollera-supplier       ──┘         ↑
                              Clerk (auth)
```

## Monorepo Structure

```
sollera/
├── apps/
│   ├── sollera/                # Customer-facing marketplace
│   ├── sollera-admin/          # Internal admin platform
│   ├── sollera-supplier/       # Supplier portal
│   └── sollera-api/            # Centralized backend API
├── packages/
│   ├── typescript-config/      # Shared tsconfig presets
│   ├── eslint-config/          # Shared ESLint configs
│   ├── api-client/             # Typed HTTP client for sollera-api
│   └── shared/                 # Shared types, constants, utilities
├── turbo.json
├── package.json
└── yarn.lock
```

## App Purposes

| App | Purpose |
|-----|---------|
| `sollera` | Customer-facing marketplace: browse, search, cart, checkout, order tracking |
| `sollera-admin` | Internal admin platform: manage users, suppliers, products, orders, analytics |
| `sollera-supplier` | Supplier portal: manage own products/inventory, view orders, payouts |
| `sollera-api` | Centralized API: all business logic, database access, auth verification |

## Folder Structure

### Frontend apps (sollera, sollera-admin, sollera-supplier)

All three follow the same convention:

```
apps/sollera/
├── src/
│   ├── app/                    # Next.js App Router (layouts, pages, route groups)
│   ├── lib/                    # App-specific utilities, hooks, helpers
│   ├── components/             # App-specific components (when UI work begins)
│   └── styles/                 # Global styles
├── public/                     # Static assets
├── next.config.ts
├── tsconfig.json
├── .env.local
└── package.json
```

### sollera-api

```
apps/sollera-api/
├── src/
│   ├── app/
│   │   └── api/                # All API Route Handlers organized by domain
│   │       ├── auth/           # Clerk webhook sync
│   │       ├── products/
│   │       ├── orders/
│   │       ├── suppliers/
│   │       ├── users/
│   │       └── admin/
│   ├── lib/
│   │   ├── db/                 # Prisma client instance
│   │   ├── auth/               # Clerk verification, role guards
│   │   └── services/           # Business logic layer
│   └── middleware.ts           # Request-level auth/rate-limiting
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── next.config.ts
├── tsconfig.json
├── .env.local
└── package.json
```

## Shared Packages

### @sollera/typescript-config

```
packages/typescript-config/
├── base.json                   # Strict shared settings
├── nextjs.json                 # Extends base, adds Next.js settings
└── package.json
```

Each app extends: `{ "extends": "@sollera/typescript-config/nextjs.json" }`

### @sollera/eslint-config

```
packages/eslint-config/
├── base.js                     # Core rules (typescript-eslint, import order)
├── nextjs.js                   # Extends base, adds eslint-plugin-next
└── package.json
```

### @sollera/api-client

```
packages/api-client/
├── src/
│   ├── client.ts               # Base fetch wrapper (auth headers, error parsing)
│   ├── types.ts                # Request/response types (mirrors API contracts)
│   └── endpoints/              # Grouped by domain (products.ts, orders.ts, etc.)
├── tsconfig.json
└── package.json
```

- Frontend server components pass Clerk session token via Authorization header
- Frontend client components call their own app's thin proxy route, which forwards to sollera-api
- Types are shared — if the API changes, TypeScript catches mismatches across all consumers

### @sollera/shared

Shared types, constants, and validation schemas (e.g., role enums, status enums). No business logic.

## TypeScript Strategy

- Strict mode from day one (`strict: true`, `noUncheckedIndexedAccess: true`)
- Shared base config in `@sollera/typescript-config`
- Next.js preset extends base with JSX and plugin settings
- No per-app overrides unless truly necessary

## ESLint Strategy

- Shared base config in `@sollera/eslint-config`
- Next.js preset extends base with `eslint-plugin-next`
- Turborepo caches lint results across all apps
- One place to update rules, all apps stay consistent

## Environment Variable Strategy

### Per-app .env.local files (not committed)

```
apps/sollera/.env.local
  NEXT_PUBLIC_API_URL=http://localhost:3001/api
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...

apps/sollera-admin/.env.local
  NEXT_PUBLIC_API_URL=http://localhost:3001/api
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...

apps/sollera-supplier/.env.local
  NEXT_PUBLIC_API_URL=http://localhost:3001/api
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...

apps/sollera-api/.env.local
  DATABASE_URL=postgresql://...
  CLERK_SECRET_KEY=sk_test_...
  CLERK_WEBHOOK_SECRET=whsec_...
```

### Conventions

- `NEXT_PUBLIC_` prefix for browser-accessible values only
- Server-only secrets stay in `sollera-api`
- `.env.example` file in each app documenting required vars (committed)
- Vercel handles production env vars per-project

### Local dev ports

| App | Port |
|-----|------|
| sollera | 3000 |
| sollera-api | 3001 |
| sollera-admin | 3002 |
| sollera-supplier | 3003 |

## API Communication Strategy

### REST with typed client

- Plain REST endpoints in `sollera-api` (no GraphQL, no tRPC)
- `@sollera/api-client` provides typed wrappers around fetch
- All frontend apps import `@sollera/api-client` for type-safe API calls

### Request flow

```
Customer browser
  -> sollera app (server component)
    -> @sollera/api-client.products.list()
      -> GET sollera-api/api/products
        -> service layer -> Prisma -> Neon DB
```

## Database Strategy

### Prisma in sollera-api only

```
apps/sollera-api/prisma/
├── schema.prisma
└── migrations/
```

### Core models

| Model | Purpose |
|-------|---------|
| User | Synced from Clerk via webhook (clerkId, email, role, name) |
| Supplier | Linked to User, stores business info (companyName, status) |
| Product | Belongs to Supplier (name, description, price, status, images) |
| Category | Product categorization |
| Order | Belongs to User/customer, contains line items |
| OrderItem | Belongs to Order and Product (quantity, price at purchase time) |

### Key decisions

- Clerk is auth source of truth; User table mirrors via webhook sync
- Role stored in both Clerk metadata and DB (Clerk for middleware, DB for queries)
- Soft deletes for products and suppliers (status field)
- Single schema file to start
- Prisma client with Neon serverless adapter for connection pooling

## Auth & Role-Based Access

### Roles

| Role | App Access | Capabilities |
|------|-----------|-------------|
| `customer` | sollera | Browse, purchase, manage orders |
| `supplier` | sollera-supplier | Manage own products, view own orders, payouts |
| `admin` | sollera-admin | Full access: manage users, suppliers, products, orders |

### Auth flow

1. Clerk handles authentication (sign up, sign in, session management, JWT)
2. Role stored in Clerk user metadata, set during registration or by admin
3. `sollera-api` middleware verifies Clerk JWT on every request
4. Route-level `requireRole()` guard in route handlers

### Access control flow

```
Request with Clerk token
  -> sollera-api middleware (verify JWT)
    -> route handler
      -> requireRole('admin')   // 403 if wrong role
        -> service layer
```

### Frontend protection

- Each frontend app uses Clerk's Next.js middleware to protect pages
- `sollera-admin` only allows `admin` role
- `sollera-supplier` only allows `supplier` role
- `sollera` allows `customer` and unauthenticated (for browsing)
- Frontend protection is UX convenience; `sollera-api` is the real security gate

### Supplier onboarding

Sign up -> assigned `supplier` role -> admin approves via `sollera-admin` -> supplier status set to `active`

## Development Order

| Phase | What | Why |
|-------|------|-----|
| 1 | Monorepo scaffold | Turborepo, yarn workspaces, shared configs, all 4 apps boilerplated |
| 2 | `sollera-api` foundation | Prisma schema, DB connection, Clerk webhook sync, middleware |
| 3 | `@sollera/api-client` | Typed client with auth header handling, first endpoint wired |
| 4 | `sollera` (customer app) | Auth flow, product browsing — core user experience |
| 5 | `sollera-supplier` | Supplier onboarding, product management — marketplace supply |
| 6 | `sollera-admin` | User/supplier/order management — operational tooling |

## Initialization Commands

```bash
# 1. Create root directory
mkdir sollera && cd sollera

# 2. Initialize yarn and git
git init
yarn init -y

# 3. Configure yarn workspaces in root package.json

# 4. Create directory structure
mkdir -p apps/sollera apps/sollera-admin apps/sollera-supplier apps/sollera-api
mkdir -p packages/typescript-config packages/eslint-config packages/api-client packages/shared

# 5. Install Turborepo at root
yarn add turbo -D -W

# 6. Create Next.js apps (in each app dir)
cd apps/sollera && npx create-next-app@latest . --typescript --app --eslint --src-dir --no-tailwind --no-import-alias
# Repeat for sollera-admin, sollera-supplier, sollera-api

# 7. Install Prisma in sollera-api
cd apps/sollera-api && yarn add prisma -D && yarn add @prisma/client && npx prisma init
```

## Files to Create First

| Order | File | Purpose |
|-------|------|---------|
| 1 | `package.json` (root) | Yarn workspaces config |
| 2 | `turbo.json` | Pipeline config (build, lint, dev) |
| 3 | `.gitignore` | Node modules, .env, .next, etc. |
| 4 | `packages/typescript-config/base.json` | Shared TS settings |
| 5 | `packages/typescript-config/nextjs.json` | Next.js TS preset |
| 6 | `packages/eslint-config/base.js` | Shared lint rules |
| 7 | `packages/eslint-config/nextjs.js` | Next.js lint preset |
| 8 | Each app's `package.json` | Correct name (@sollera/...) and workspace deps |
| 9 | Each app's `.env.example` | Document required env vars |
| 10 | `apps/sollera-api/prisma/schema.prisma` | Initial data models |
| 11 | `README.md` | Setup instructions, architecture overview |
