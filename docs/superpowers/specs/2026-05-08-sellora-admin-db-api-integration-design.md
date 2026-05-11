# Sellora Admin: Database + API Integration Design

## Overview

Wire `sellora-admin` to real data: seed the Postgres database, refactor the shared `@sellora/api-client` to use axios with interceptors, and replace static mocks in admin pages with live API calls.

The architecture follows the existing monorepo spec: admin never touches the database directly. All data flows through `sellora-api`.

```
sellora-admin (3002)  ──axios──>  sellora-api (3001)  ──Prisma──>  Neon (Postgres)
                          ↑
                    Clerk JWT (via window.Clerk.session.getToken())
```

## Goals

- Seed the database with representative data so admin pages render meaningfully.
- Provide a centralized, scalable axios-based API client shared across all 3 frontend apps.
- Replace static mocks in admin pages with live API calls.
- Auto-attach Clerk JWTs to outbound requests, auto-redirect on 401.

## Non-goals

- Mutation flows for admin writes (React Query is in scope for reads; writes are out of scope this iteration).
- Toast notification UI (the client exposes hooks; visual integration is later).
- Pagination on list endpoints (seed dataset is small enough not to need it).
- DTO layer distinct from Prisma types (wire types mirror Prisma shapes; `Decimal` arrives as `string`).
- Customer/supplier app wiring (this spec is admin-only, but the shared client design accommodates them).

## Component Design

### 1. `@sellora/api-client` — refactored to axios

Replaces the current 32-line fetch wrapper. Structured for scale: many resources, many apps.

```
packages/api-client/
├── src/
│   ├── client.ts             # createApiClient(config): builds axios instance, attaches all endpoint groups
│   ├── errors.ts             # ApiError class + normalization helper
│   ├── types.ts              # Wire-format types: User, Supplier, Product, Order, Category, OrderItem
│   ├── endpoints/
│   │   ├── products.ts       # list, get, create, update, remove
│   │   ├── orders.ts         # list, get, updateStatus, create
│   │   ├── suppliers.ts      # list, get, updateStatus
│   │   ├── users.ts          # list
│   │   └── categories.ts     # list, create, update, remove
│   └── index.ts              # public surface
├── package.json              # adds axios dep
└── tsconfig.json
```

#### Configuration

```ts
type ApiClientConfig = {
  baseURL: string;
  getToken: () => Promise<string | null>;
  onUnauthorized?: () => void;
};

createApiClient(config: ApiClientConfig): {
  products: ProductsApi;
  orders: OrdersApi;
  suppliers: SuppliersApi;
  users: UsersApi;
  categories: CategoriesApi;
};
```

Apps inject token source and 401 behavior — the shared package stays auth-agnostic.

#### Interceptors

**Request:**
- Call `config.getToken()`. If non-null, set `Authorization: Bearer <token>`.
- Set `Content-Type: application/json` for non-GET requests.

**Response (success):** identity passthrough — endpoint methods unwrap `response.data`.

**Response (error):** normalize into `ApiError` and rethrow. Behaviors:
- `401` → call `onUnauthorized()` (if provided), then throw `ApiError("Unauthorized", 401)`.
- `403` → throw `ApiError(serverMessage ?? "Forbidden", 403)`.
- `4xx` → throw `ApiError(serverMessage ?? "Request failed", status)`.
- `5xx` → throw `ApiError("Server error", status)`.
- No response (network) → throw `ApiError("Network error", 0)`.
- All non-401 errors logged via `console.error` for visibility.

#### Endpoint method shape

Each endpoint group is a typed object. Example:

```ts
type ProductsApi = {
  list(filters?: { status?: string; categoryId?: string; supplierId?: string }): Promise<Product[]>;
  get(id: string): Promise<Product>;
  create(data: CreateProductInput): Promise<Product>;
  update(id: string, data: UpdateProductInput): Promise<Product>;
  remove(id: string): Promise<void>;
};
```

All five HTTP verbs (GET, POST, PUT, PATCH, DELETE) are supported via internal helpers; named methods per resource keep call sites readable.

#### Wire-format types

Mirror the Prisma model shapes but serialized:
- `Decimal` fields → `string`
- `Date` fields → `string` (ISO 8601)
- Relations included where the API includes them (e.g., `Order.user`, `Order.items[]`).

These live in `api-client/src/types.ts` rather than `@sellora/shared` because they are HTTP wire contracts, not domain types. `@sellora/shared` keeps role/status enums.

### 2. Admin client wiring

```
apps/sellora-admin/src/lib/api/
└── client.ts   # singleton: configured api client instance
```

```ts
import { createApiClient } from "@sellora/api-client";

declare global {
  interface Window {
    Clerk?: { session?: { getToken: () => Promise<string | null> } };
  }
}

export const api = createApiClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL!,
  getToken: async () => (await window.Clerk?.session?.getToken?.()) ?? null,
  onUnauthorized: () => {
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
  },
});
```

`window.Clerk?.session?.getToken()` is Clerk's standard browser-side accessor; works in any client-component context without a React hook.

This is a singleton instance — pages import `api` directly. Server-side data fetching is not used in this iteration (pages are Client Components per the prior decision).

### 3. Admin page wiring

Each of the 5 admin pages replaces static mock data with live fetches:

| Page | Endpoint |
|------|----------|
| `app/page.tsx` (dashboard) | `api.orders.list({ limit: 5 })`, `api.suppliers.list({ status: "pending" })` |
| `app/orders/page.tsx` | `api.orders.list()` |
| `app/products/page.tsx` | `api.products.list()` |
| `app/suppliers/page.tsx` | `api.suppliers.list()` |
| `app/users/page.tsx` | `api.users.list()` |

#### Pattern

Each page uses `useQuery` from `@tanstack/react-query`. One hook call replaces the entire fetch lifecycle:

```ts
const { data, error, isPending } = useQuery({
  queryKey: ["orders"],
  queryFn: () => api.orders.list(),
});
```

`queryKey` is the cache key (array per resource). `queryFn` is the fetcher closure that calls the api client. Pages render a loading skeleton, an error banner on failure, and the existing table on success. Column render functions stay in place (pages are already `"use client"`).

**Why React Query fits here:**
- Zero per-page boilerplate vs. `useEffect` + 3 `useState`s.
- Built-in caching means navigating between admin pages doesn't re-fetch.
- Auto-revalidation on window focus is appropriate for an admin dashboard.
- Strong mutation story (`useMutation` + `queryClient.invalidateQueries`) for when admin writes land next.
- Devtools available if we ever add `@tanstack/react-query-devtools` later.

**Configuration:** A `<QueryClientProvider client={queryClient}>` provider in `app/layout.tsx` wraps the app. The `QueryClient` is constructed with a `QueryCache` that has a global `onError` — it skips 401s (already handled by the axios interceptor) and `console.error`s the rest. This keeps individual pages clean.

**Cache keys:** Arrays per resource (`["orders"]`, `["products"]`, etc.). When filters land later, keys become `["orders", { status }]` — React Query handles this natively.

**Mutations:** Out of scope this iteration. When added, pages use `useMutation` and call `queryClient.invalidateQueries({ queryKey: ["orders"] })` on success.

#### Stat-card values on dashboard

The dashboard's hardcoded stat cards (Total Revenue, Total Orders, etc.) become derivations from fetched data where possible:
- Total Orders: `orders.length` (or a separate count endpoint later)
- Active Users / Active Suppliers: counts from list endpoints
- Total Revenue: sum of completed order totals
- Trend percentages: deferred (need historical data); displayed as static placeholder for now

### 4. Database seed

```
apps/sellora-api/prisma/seed.ts
```

#### Scope

- **5 users** with stable fake `clerkId`s (`seed_admin_001`, `seed_supplier_001`, etc.):
  - 1 admin
  - 2 suppliers
  - 2 customers
- **2 suppliers** linked to the supplier users:
  - 1 `active` ("Fresh Farms Co.")
  - 1 `pending` ("Artisan Goods")
- **5 categories**: Produce, Electronics, Apparel, Home Goods, Books
- **~15 products** distributed across the 2 suppliers and 5 categories, mix of `draft`/`published` status, realistic prices
- **~10 orders** belonging to the 2 customer users, mix of `pending`/`processing`/`shipped`/`completed`/`cancelled`, each with 1-3 line items

#### Seed wiring

`apps/sellora-api/package.json` additions:
```json
{
  "scripts": {
    "db:seed": "prisma db seed"
  },
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  },
  "devDependencies": {
    "tsx": "^4"
  }
}
```

#### Idempotency

Seed uses `upsert` keyed on stable identifiers (clerkId, slug, name) so it can run repeatedly without duplicating rows. Orders use `deleteMany` then `create` (line items make upsert awkward).

#### First-time setup commands

```bash
cd apps/sellora-api
yarn db:push    # pushes schema to Neon (no migrations dir yet)
yarn db:seed    # runs the seed script
```

### 5. Environment variables

Admin app needs `NEXT_PUBLIC_API_URL`. Adding to:
- `apps/sellora-admin/.env.local` (uncommitted): `NEXT_PUBLIC_API_URL=http://localhost:3001/api`
- `apps/sellora-admin/.env.example` (committed): same line as documentation

If `.env.example` doesn't exist, create it.

## Error handling summary

| Layer | Behavior |
|-------|----------|
| API route handler | Existing `handleApiError` returns `{ error: string }` JSON with appropriate status |
| Axios interceptor | Normalizes to `ApiError(message, status)`, runs `onUnauthorized` for 401, logs non-401s |
| Page | Catches `ApiError`, sets error state, renders inline banner with `error.message` |

No global toast UI in this iteration. The hook points (`onUnauthorized`, `console.error` calls) make it easy to add later.

## File-level change inventory

**New:**
- `packages/api-client/src/errors.ts`
- `packages/api-client/src/types.ts`
- `packages/api-client/src/endpoints/products.ts`
- `packages/api-client/src/endpoints/orders.ts`
- `packages/api-client/src/endpoints/suppliers.ts`
- `packages/api-client/src/endpoints/users.ts`
- `packages/api-client/src/endpoints/categories.ts`
- `apps/sellora-admin/src/lib/api/client.ts`
- `apps/sellora-admin/src/components/query-provider.tsx` — `<QueryClientProvider>` wrapper with global error handling
- `apps/sellora-api/prisma/seed.ts`
- `apps/sellora-admin/.env.local` (if missing)
- `apps/sellora-admin/.env.example` (if missing)

**Modified:**
- `packages/api-client/src/client.ts` — replaced with axios-based factory
- `packages/api-client/src/index.ts` — re-exports new surface
- `packages/api-client/package.json` — adds `axios` dep
- `apps/sellora-admin/package.json` — adds `@tanstack/react-query` dep
- `apps/sellora-admin/src/app/layout.tsx` — wrap children in `<ClerkProvider>` + `<QueryProvider>`
- `apps/sellora-api/package.json` — adds `tsx` devDep, seed script, prisma seed config
- `apps/sellora-admin/src/app/page.tsx` — replace mock with `useQuery` calls
- `apps/sellora-admin/src/app/orders/page.tsx` — replace mock with `useQuery`
- `apps/sellora-admin/src/app/products/page.tsx` — replace mock with `useQuery`
- `apps/sellora-admin/src/app/suppliers/page.tsx` — replace mock with `useQuery`
- `apps/sellora-admin/src/app/users/page.tsx` — replace mock with `useQuery`

**Deleted:** none

## Open questions

None at design time — all architectural choices made up front.
