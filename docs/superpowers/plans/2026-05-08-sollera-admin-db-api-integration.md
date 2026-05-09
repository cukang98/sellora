# Sollera Admin: Database + API Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire `sollera-admin` to live data — refactor `@sollera/api-client` to axios, seed the Postgres database, and replace static mocks in admin pages with `useQuery` calls.

**Architecture:** `admin (3002)` → axios client (auto-attaches Clerk JWT) → `sollera-api (3001)` → Prisma → Neon Postgres. Admin pages fetch via React Query; mutations are out of scope this iteration.

**Tech Stack:** Next.js 15 App Router, TypeScript, axios, React Query, Prisma 6, Neon Postgres, Clerk, Yarn workspaces, Turborepo.

**Testing:** Skipped per user instruction. Each task ends with manual verification (run dev server, hit the endpoint or page, confirm it works).

**Spec:** `docs/superpowers/specs/2026-05-08-sollera-admin-db-api-integration-design.md`

---

## File Structure

**New files:**
- `packages/api-client/src/errors.ts` — `ApiError` class + axios error normalizer
- `packages/api-client/src/types.ts` — wire-format response types
- `packages/api-client/src/endpoints/products.ts`
- `packages/api-client/src/endpoints/orders.ts`
- `packages/api-client/src/endpoints/suppliers.ts`
- `packages/api-client/src/endpoints/users.ts`
- `packages/api-client/src/endpoints/categories.ts`
- `packages/api-client/tsconfig.json` — strict TS config (currently missing)
- `apps/sollera-admin/src/lib/api/client.ts` — singleton api client
- `apps/sollera-admin/src/components/query-provider.tsx` — `<QueryClientProvider>` wrapper
- `apps/sollera-admin/src/middleware.ts` — Clerk middleware (currently empty file)
- `apps/sollera-admin/src/app/sign-in/[[...sign-in]]/page.tsx`
- `apps/sollera-admin/src/app/sign-up/[[...sign-up]]/page.tsx`
- `apps/sollera-api/prisma/seed.ts`

**Modified:**
- `packages/api-client/src/client.ts` — replaced with axios factory
- `packages/api-client/src/index.ts` — re-exports new surface
- `packages/api-client/package.json` — adds `axios`
- `apps/sollera-admin/package.json` — adds `@tanstack/react-query`
- `apps/sollera-admin/src/app/layout.tsx` — wrap in `<ClerkProvider>` + `<QueryProvider>`
- `apps/sollera-admin/src/app/page.tsx` — wire to API
- `apps/sollera-admin/src/app/orders/page.tsx` — wire to API
- `apps/sollera-admin/src/app/products/page.tsx` — wire to API
- `apps/sollera-admin/src/app/suppliers/page.tsx` — wire to API
- `apps/sollera-admin/src/app/users/page.tsx` — wire to API
- `apps/sollera-admin/.env.local` — add Clerk URL vars
- `apps/sollera-admin/.env.example` — same documented
- `apps/sollera-api/package.json` — adds `tsx` devDep, prisma seed config

---

## Setup Note (read before starting)

The admin app's API endpoints for users/suppliers require `role: 'admin'` on the Clerk user's session. After completing the plan:

1. Run admin dev server and navigate to `/sign-up`. Sign up.
2. In the Clerk Dashboard (https://dashboard.clerk.com), open your user, go to **Public metadata**, and set:
   ```json
   { "role": "admin" }
   ```
3. Sign out and back in to refresh the JWT claims.
4. The Clerk webhook handler at `apps/sollera-api/src/app/api/auth/webhook/route.ts` will sync this user to the DB on next webhook event. To trigger immediately, edit your profile in Clerk so a `user.updated` webhook fires.

---

## Task 1: Install dependencies

**Files:**
- Modify: `packages/api-client/package.json`
- Modify: `apps/sollera-admin/package.json`
- Modify: `apps/sollera-api/package.json`

- [ ] **Step 1: Add axios to api-client + typescript devDep**

```bash
yarn workspace @sollera/api-client add axios
yarn workspace @sollera/api-client add -D typescript
```

(typescript is missing from api-client's devDeps; it's needed for the `tsc --noEmit` type checks used as verification in later tasks.)

- [ ] **Step 2: Add a type-check script to api-client**

Modify `packages/api-client/package.json` to add a `scripts` block. Final shape:

```json
{
  "name": "@sollera/api-client",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "@sollera/typescript-config": "*",
    "@sollera/shared": "*",
    "axios": "..."
  },
  "devDependencies": {
    "typescript": "..."
  }
}
```

(Keep the actual versions yarn installs.)

- [ ] **Step 3: Add @tanstack/react-query to admin**

```bash
yarn workspace @sollera/admin add @tanstack/react-query
```

- [ ] **Step 4: Add tsx (devDep) to api**

```bash
yarn workspace @sollera/api add -D tsx
```

- [ ] **Step 5: Verify**

```bash
grep -E '"axios"|"@tanstack/react-query"|"tsx"|"typescript"' packages/api-client/package.json apps/sollera-admin/package.json apps/sollera-api/package.json
```

Expected: each new dep appears in its respective `package.json`.

- [ ] **Step 6: Commit**

```bash
git add packages/api-client/package.json apps/sollera-admin/package.json apps/sollera-api/package.json yarn.lock
git commit -m "Add axios, @tanstack/react-query, tsx, typescript deps for admin DB+API integration"
```

---

## Task 2: Push Prisma schema to Neon

**Files:**
- Read: `apps/sollera-api/prisma/schema.prisma`
- Read: `apps/sollera-api/.env.local`

- [ ] **Step 1: Generate Prisma client**

```bash
yarn workspace @sollera/api db:generate
```

Expected: "Generated Prisma Client" output. No errors.

- [ ] **Step 2: Push schema**

```bash
yarn workspace @sollera/api db:push
```

Expected: "Your database is now in sync with your Prisma schema." Existing data preserved (this is the first push; tables get created).

- [ ] **Step 3: Verify connection**

```bash
yarn workspace @sollera/api dlx prisma db execute --stdin <<< "SELECT 1;"
```

Expected: success exit code. (If this fails, check `DATABASE_URL` in `apps/sollera-api/.env.local`.)

- [ ] **Step 4: No commit needed** — this task only mutates the remote database.

---

## Task 3: Create wire-format types in api-client

**Files:**
- Create: `packages/api-client/src/types.ts`
- Create: `packages/api-client/tsconfig.json`

- [ ] **Step 1: Create tsconfig if missing**

Check first: `ls packages/api-client/tsconfig.json`. If absent, create:

```json
{
  "extends": "@sollera/typescript-config/base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "declaration": true
  },
  "include": ["src/**/*"]
}
```

If `@sollera/typescript-config/base.json` doesn't exist either, fall back to:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src/**/*"]
}
```

- [ ] **Step 2: Create types.ts**

```ts
// packages/api-client/src/types.ts

export type User = {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
};

export type Supplier = {
  id: string;
  userId: string;
  companyName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  user?: { name: string | null; email: string };
  _count?: { products: number };
  products?: Product[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
};

export type Product = {
  id: string;
  supplierId: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  price: string; // Prisma Decimal serialized as string
  status: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
  supplier?: { companyName: string };
  category?: { name: string; slug: string } | null;
};

export type OrderItem = {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: string;
  product?: {
    name: string;
    images: string[];
    supplier?: { companyName: string };
  };
};

export type Order = {
  id: string;
  userId: string;
  status: string;
  total: string;
  createdAt: string;
  updatedAt: string;
  user?: { name: string | null; email: string };
  items?: OrderItem[];
};
```

- [ ] **Step 3: Verify**

```bash
yarn workspace @sollera/api-client type-check
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
git add packages/api-client/src/types.ts packages/api-client/tsconfig.json
git commit -m "Add wire-format types to @sollera/api-client"
```

---

## Task 4: Create error class and axios error normalizer

**Files:**
- Create: `packages/api-client/src/errors.ts`

- [ ] **Step 1: Create errors.ts**

```ts
// packages/api-client/src/errors.ts
import type { AxiosError } from "axios";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ServerErrorBody = { error?: string } | undefined;

export function normalizeAxiosError(error: AxiosError): ApiError {
  if (!error.response) {
    return new ApiError(error.message || "Network error", 0);
  }
  const status = error.response.status;
  const body = error.response.data as ServerErrorBody;
  const serverMessage = body?.error;

  if (status === 401) return new ApiError(serverMessage ?? "Unauthorized", 401, body);
  if (status === 403) return new ApiError(serverMessage ?? "Forbidden", 403, body);
  if (status >= 500) return new ApiError(serverMessage ?? "Server error", status, body);
  return new ApiError(serverMessage ?? "Request failed", status, body);
}
```

- [ ] **Step 2: Verify**

```bash
yarn workspace @sollera/api-client type-check
```

Expected: zero errors.

- [ ] **Step 3: Commit**

```bash
git add packages/api-client/src/errors.ts
git commit -m "Add ApiError class and axios error normalizer"
```

---

## Task 5: Refactor client.ts to axios with interceptors

**Files:**
- Modify: `packages/api-client/src/client.ts` (full rewrite)

- [ ] **Step 1: Replace client.ts contents**

```ts
// packages/api-client/src/client.ts
import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosError,
} from "axios";
import { ApiError, normalizeAxiosError } from "./errors";
import { createProductsApi, type ProductsApi } from "./endpoints/products";
import { createOrdersApi, type OrdersApi } from "./endpoints/orders";
import { createSuppliersApi, type SuppliersApi } from "./endpoints/suppliers";
import { createUsersApi, type UsersApi } from "./endpoints/users";
import { createCategoriesApi, type CategoriesApi } from "./endpoints/categories";

export type ApiClientConfig = {
  baseURL: string;
  getToken: () => Promise<string | null>;
  onUnauthorized?: () => void;
};

export type Verbs = {
  get<T>(path: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(path: string, config?: AxiosRequestConfig): Promise<T>;
};

export type ApiClient = Verbs & {
  axios: AxiosInstance;
  products: ProductsApi;
  orders: OrdersApi;
  suppliers: SuppliersApi;
  users: UsersApi;
  categories: CategoriesApi;
};

export function createApiClient(config: ApiClientConfig): ApiClient {
  const instance = axios.create({
    baseURL: config.baseURL,
    headers: { "Content-Type": "application/json" },
  });

  instance.interceptors.request.use(async (req) => {
    const token = await config.getToken();
    if (token) {
      req.headers.set("Authorization", `Bearer ${token}`);
    }
    return req;
  });

  instance.interceptors.response.use(
    (res) => res,
    (error: AxiosError) => {
      const apiError = normalizeAxiosError(error);
      if (apiError.status === 401) {
        config.onUnauthorized?.();
      } else {
        console.error(`[api-client] ${apiError.status} ${apiError.message}`);
      }
      return Promise.reject(apiError);
    },
  );

  const verbs: Verbs = {
    get: (path, c) => instance.get(path, c).then((r) => r.data),
    post: (path, data, c) => instance.post(path, data, c).then((r) => r.data),
    put: (path, data, c) => instance.put(path, data, c).then((r) => r.data),
    patch: (path, data, c) => instance.patch(path, data, c).then((r) => r.data),
    delete: (path, c) => instance.delete(path, c).then((r) => r.data),
  };

  return {
    axios: instance,
    ...verbs,
    products: createProductsApi(verbs),
    orders: createOrdersApi(verbs),
    suppliers: createSuppliersApi(verbs),
    users: createUsersApi(verbs),
    categories: createCategoriesApi(verbs),
  };
}
```

Note: this imports endpoint factories that don't exist yet — the next task creates them. `tsc` will fail until Task 6 completes.

- [ ] **Step 2: Commit (will compile after Task 6)**

```bash
git add packages/api-client/src/client.ts
git commit -m "Refactor api-client to axios with interceptors"
```

---

## Task 6: Create endpoint files

**Files:**
- Create: `packages/api-client/src/endpoints/products.ts`
- Create: `packages/api-client/src/endpoints/orders.ts`
- Create: `packages/api-client/src/endpoints/suppliers.ts`
- Create: `packages/api-client/src/endpoints/users.ts`
- Create: `packages/api-client/src/endpoints/categories.ts`

- [ ] **Step 1: Create products endpoint**

```ts
// packages/api-client/src/endpoints/products.ts
import type { Verbs } from "../client";
import type { Product } from "../types";

export type ProductsApi = {
  list(filters?: {
    status?: string;
    categoryId?: string;
    supplierId?: string;
  }): Promise<Product[]>;
  get(id: string): Promise<Product>;
  create(data: {
    supplierId: string;
    name: string;
    description?: string;
    price: number;
    categoryId?: string;
    images?: string[];
  }): Promise<Product>;
  update(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      price: number;
      categoryId: string;
      status: string;
      images: string[];
    }>,
  ): Promise<Product>;
};

export function createProductsApi(verbs: Verbs): ProductsApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      if (filters?.categoryId) params.set("categoryId", filters.categoryId);
      if (filters?.supplierId) params.set("supplierId", filters.supplierId);
      const qs = params.toString();
      return verbs.get<Product[]>(`/products${qs ? `?${qs}` : ""}`);
    },
    get: (id) => verbs.get<Product>(`/products/${id}`),
    create: (data) => verbs.post<Product>("/products", data),
    update: (id, data) => verbs.patch<Product>(`/products/${id}`, data),
  };
}
```

- [ ] **Step 2: Create orders endpoint**

```ts
// packages/api-client/src/endpoints/orders.ts
import type { Verbs } from "../client";
import type { Order } from "../types";

export type OrdersApi = {
  list(filters?: { status?: string }): Promise<Order[]>;
  get(id: string): Promise<Order>;
  create(data: {
    total: number;
    items: { productId: string; quantity: number; price: number }[];
  }): Promise<Order>;
  updateStatus(id: string, status: string): Promise<Order>;
};

export function createOrdersApi(verbs: Verbs): OrdersApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      const qs = params.toString();
      return verbs.get<Order[]>(`/orders${qs ? `?${qs}` : ""}`);
    },
    get: (id) => verbs.get<Order>(`/orders/${id}`),
    create: (data) => verbs.post<Order>("/orders", data),
    updateStatus: (id, status) =>
      verbs.patch<Order>(`/orders/${id}`, { status }),
  };
}
```

- [ ] **Step 3: Create suppliers endpoint**

```ts
// packages/api-client/src/endpoints/suppliers.ts
import type { Verbs } from "../client";
import type { Supplier } from "../types";

export type SuppliersApi = {
  list(filters?: { status?: string }): Promise<Supplier[]>;
  get(id: string): Promise<Supplier>;
  updateStatus(id: string, status: string): Promise<Supplier>;
};

export function createSuppliersApi(verbs: Verbs): SuppliersApi {
  return {
    list: (filters) => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      const qs = params.toString();
      return verbs.get<Supplier[]>(`/suppliers${qs ? `?${qs}` : ""}`);
    },
    get: (id) => verbs.get<Supplier>(`/suppliers/${id}`),
    updateStatus: (id, status) =>
      verbs.patch<Supplier>(`/suppliers/${id}`, { status }),
  };
}
```

- [ ] **Step 4: Create users endpoint**

```ts
// packages/api-client/src/endpoints/users.ts
import type { Verbs } from "../client";
import type { User } from "../types";

export type UsersApi = {
  list(): Promise<User[]>;
};

export function createUsersApi(verbs: Verbs): UsersApi {
  return {
    list: () => verbs.get<User[]>("/users"),
  };
}
```

- [ ] **Step 5: Create categories endpoint**

```ts
// packages/api-client/src/endpoints/categories.ts
import type { Verbs } from "../client";
import type { Category } from "../types";

export type CategoriesApi = {
  list(): Promise<Category[]>;
  create(data: { name: string; slug: string }): Promise<Category>;
};

export function createCategoriesApi(verbs: Verbs): CategoriesApi {
  return {
    list: () => verbs.get<Category[]>("/categories"),
    create: (data) => verbs.post<Category>("/categories", data),
  };
}
```

- [ ] **Step 6: Verify package compiles**

```bash
yarn workspace @sollera/api-client type-check
```

Expected: zero errors.

- [ ] **Step 7: Commit**

```bash
git add packages/api-client/src/endpoints/
git commit -m "Add typed endpoint groups to @sollera/api-client"
```

---

## Task 7: Update api-client index exports

**Files:**
- Modify: `packages/api-client/src/index.ts`

- [ ] **Step 1: Replace index.ts**

```ts
// packages/api-client/src/index.ts
export {
  createApiClient,
  type ApiClient,
  type ApiClientConfig,
  type Verbs,
} from "./client";
export { ApiError } from "./errors";
export type {
  User,
  Supplier,
  Category,
  Product,
  Order,
  OrderItem,
} from "./types";
export type { ProductsApi } from "./endpoints/products";
export type { OrdersApi } from "./endpoints/orders";
export type { SuppliersApi } from "./endpoints/suppliers";
export type { UsersApi } from "./endpoints/users";
export type { CategoriesApi } from "./endpoints/categories";
```

- [ ] **Step 2: Verify**

```bash
yarn workspace @sollera/api-client type-check
```

Expected: zero errors.

- [ ] **Step 3: Commit**

```bash
git add packages/api-client/src/index.ts
git commit -m "Export new api-client surface"
```

---

## Task 8: Create and run database seed

**Files:**
- Create: `apps/sollera-api/prisma/seed.ts`
- Modify: `apps/sollera-api/package.json`

- [ ] **Step 1: Create seed.ts**

```ts
// apps/sollera-api/prisma/seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database…");

  // Categories
  const categoryData = [
    { name: "Produce", slug: "produce" },
    { name: "Electronics", slug: "electronics" },
    { name: "Apparel", slug: "apparel" },
    { name: "Home Goods", slug: "home-goods" },
    { name: "Books", slug: "books" },
  ];

  const categories = await Promise.all(
    categoryData.map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        create: c,
        update: c,
      }),
    ),
  );

  // Users
  const userData = [
    { clerkId: "seed_admin_001", email: "admin@sollera.test", name: "Admin User", role: "admin" },
    { clerkId: "seed_supplier_001", email: "fresh@sollera.test", name: "Fresh Farms Owner", role: "supplier" },
    { clerkId: "seed_supplier_002", email: "artisan@sollera.test", name: "Artisan Goods Owner", role: "supplier" },
    { clerkId: "seed_customer_001", email: "alice@sollera.test", name: "Alice Johnson", role: "customer" },
    { clerkId: "seed_customer_002", email: "bob@sollera.test", name: "Bob Smith", role: "customer" },
  ];

  const users = await Promise.all(
    userData.map((u) =>
      prisma.user.upsert({
        where: { clerkId: u.clerkId },
        create: u,
        update: u,
      }),
    ),
  );

  const supplierUser1 = users.find((u) => u.clerkId === "seed_supplier_001")!;
  const supplierUser2 = users.find((u) => u.clerkId === "seed_supplier_002")!;
  const customer1 = users.find((u) => u.clerkId === "seed_customer_001")!;
  const customer2 = users.find((u) => u.clerkId === "seed_customer_002")!;

  // Suppliers
  const supplier1 = await prisma.supplier.upsert({
    where: { userId: supplierUser1.id },
    create: { userId: supplierUser1.id, companyName: "Fresh Farms Co.", status: "active" },
    update: { companyName: "Fresh Farms Co.", status: "active" },
  });

  const supplier2 = await prisma.supplier.upsert({
    where: { userId: supplierUser2.id },
    create: { userId: supplierUser2.id, companyName: "Artisan Goods", status: "pending" },
    update: { companyName: "Artisan Goods", status: "pending" },
  });

  // Reset products + orders for clean seed
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  // Products
  const cat = (slug: string) => categories.find((c) => c.slug === slug)!;

  const productSpecs = [
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Organic Avocado Box (12 ct)", price: 24.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Heirloom Tomatoes (2 lb)", price: 8.50, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Fresh Basil Bunch", price: 3.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Local Honey Jar", price: 14.00, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Seasonal Berry Mix", price: 12.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Organic Mushroom Mix", price: 9.99, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("home-goods").id, name: "Sourdough Starter Kit", price: 16.50, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Cold-Pressed Olive Oil", price: 24.00, status: "published" },
    { supplierId: supplier1.id, categoryId: cat("produce").id, name: "Wildflower Bouquet", price: 18.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("home-goods").id, name: "Handmade Ceramic Mug", price: 22.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("home-goods").id, name: "Hand-Woven Wool Throw", price: 89.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("apparel").id, name: "Linen Apron", price: 38.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("books").id, name: "Pottery Techniques (book)", price: 28.00, status: "draft" },
    { supplierId: supplier2.id, categoryId: cat("electronics").id, name: "Vintage Radio Replica", price: 145.00, status: "draft" },
    { supplierId: supplier1.id, categoryId: cat("home-goods").id, name: "Farm-Fresh Egg Carton", price: 7.50, status: "published" },
  ];

  const products = await Promise.all(
    productSpecs.map((p) =>
      prisma.product.create({
        data: {
          supplierId: p.supplierId,
          categoryId: p.categoryId,
          name: p.name,
          description: null,
          price: p.price,
          status: p.status,
          images: [],
        },
      }),
    ),
  );

  // Orders
  const orderTemplates: { customer: typeof customer1; status: string; items: { idx: number; qty: number }[] }[] = [
    { customer: customer1, status: "completed", items: [{ idx: 0, qty: 2 }, { idx: 4, qty: 1 }] },
    { customer: customer1, status: "shipped", items: [{ idx: 1, qty: 1 }] },
    { customer: customer1, status: "processing", items: [{ idx: 6, qty: 3 }, { idx: 5, qty: 1 }] },
    { customer: customer1, status: "pending", items: [{ idx: 12, qty: 1 }] },
    { customer: customer2, status: "completed", items: [{ idx: 2, qty: 4 }, { idx: 3, qty: 1 }] },
    { customer: customer2, status: "completed", items: [{ idx: 13, qty: 2 }] },
    { customer: customer2, status: "cancelled", items: [{ idx: 6, qty: 1 }] },
    { customer: customer2, status: "shipped", items: [{ idx: 14, qty: 1 }, { idx: 0, qty: 1 }] },
    { customer: customer1, status: "pending", items: [{ idx: 7, qty: 2 }] },
    { customer: customer2, status: "processing", items: [{ idx: 4, qty: 3 }] },
  ];

  for (const o of orderTemplates) {
    const items = o.items.map((i) => ({
      productId: products[i.idx]!.id,
      quantity: i.qty,
      price: Number(products[i.idx]!.price),
    }));
    const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    await prisma.order.create({
      data: {
        userId: o.customer.id,
        status: o.status,
        total,
        items: { create: items },
      },
    });
  }

  console.log("Seed complete:", {
    users: users.length,
    suppliers: 2,
    categories: categories.length,
    products: products.length,
    orders: orderTemplates.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
```

- [ ] **Step 2: Add seed config to api package.json**

Modify `apps/sollera-api/package.json` — add a `prisma` block at the top level and a `db:seed` script. Example final shape:

```json
{
  "name": "@sollera/api",
  "scripts": {
    "...": "...",
    "db:seed": "prisma db seed"
  },
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

(Keep all existing fields; add `db:seed` to scripts and the new top-level `prisma` block.)

- [ ] **Step 3: Run seed**

```bash
yarn workspace @sollera/api db:seed
```

Expected output ends with:
```
Seed complete: { users: 5, suppliers: 2, categories: 5, products: 15, orders: 10 }
```

- [ ] **Step 4: Verify in DB**

```bash
yarn workspace @sollera/api dlx prisma studio
```

Open browser, check tables: 5 users, 2 suppliers, 5 categories, 15 products, 10 orders. Close studio when done.

- [ ] **Step 5: Commit**

```bash
git add apps/sollera-api/prisma/seed.ts apps/sollera-api/package.json yarn.lock
git commit -m "Seed Postgres with users, suppliers, products, orders"
```

---

## Task 9: Wire Clerk into admin app (provider, middleware, routes)

**Files:**
- Modify: `apps/sollera-admin/src/app/layout.tsx`
- Modify: `apps/sollera-admin/src/middleware.ts` (currently empty)
- Create: `apps/sollera-admin/src/app/sign-in/[[...sign-in]]/page.tsx`
- Create: `apps/sollera-admin/src/app/sign-up/[[...sign-up]]/page.tsx`
- Modify: `apps/sollera-admin/.env.local`
- Modify: `apps/sollera-admin/.env.example`

- [ ] **Step 1: Add Clerk URL env vars**

Append to `apps/sollera-admin/.env.local`:
```
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
```

Append the same lines to `apps/sollera-admin/.env.example`.

- [ ] **Step 2: Replace middleware.ts**

Path: `apps/sollera-admin/src/middleware.ts` (currently empty file)

```ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

- [ ] **Step 3: Wrap layout in ClerkProvider**

Replace `apps/sollera-admin/src/app/layout.tsx`:

```tsx
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";

export const metadata = {
  title: "Sollera Admin",
  description: "Sollera administration platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="font-sans bg-slate-50 text-slate-900 antialiased">
          <Sidebar />
          <div className="ml-64">
            <Header />
            <main className="p-8">{children}</main>
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
```

(QueryProvider is added in a later task.)

- [ ] **Step 4: Create sign-in page**

Path: `apps/sollera-admin/src/app/sign-in/[[...sign-in]]/page.tsx`

```tsx
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <SignIn />
    </div>
  );
}
```

- [ ] **Step 5: Create sign-up page**

Path: `apps/sollera-admin/src/app/sign-up/[[...sign-up]]/page.tsx`

```tsx
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <SignUp />
    </div>
  );
}
```

- [ ] **Step 6: The sign-in/sign-up routes show the sidebar/header**

Because layout.tsx wraps everything, the auth pages render inside the admin chrome. Acceptable for now — refine in a follow-up. (The pages still work; they render the Clerk widget in the main content area.)

- [ ] **Step 7: Verify**

```bash
yarn workspace @sollera/admin dev
```

In browser at http://localhost:3002:
- Visiting `/` redirects to `/sign-in`.
- `/sign-up` shows the Clerk sign-up widget.
- Sign up with a test email. After verification you're redirected to `/`.
- Stop the dev server.

- [ ] **Step 8: Commit**

```bash
git add apps/sollera-admin/src/middleware.ts apps/sollera-admin/src/app/layout.tsx apps/sollera-admin/src/app/sign-in apps/sollera-admin/src/app/sign-up apps/sollera-admin/.env.local apps/sollera-admin/.env.example
git commit -m "Wire Clerk into admin app"
```

---

## Task 10: Create admin axios client singleton

**Files:**
- Create: `apps/sollera-admin/src/lib/api/client.ts`

- [ ] **Step 1: Create client.ts**

```ts
// apps/sollera-admin/src/lib/api/client.ts
"use client";

import { createApiClient } from "@sollera/api-client";

declare global {
  interface Window {
    Clerk?: {
      session?: {
        getToken: (options?: unknown) => Promise<string | null>;
      } | null;
    };
  }
}

const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set");
}

export const api = createApiClient({
  baseURL,
  getToken: async () => {
    if (typeof window === "undefined") return null;
    return (await window.Clerk?.session?.getToken?.()) ?? null;
  },
  onUnauthorized: () => {
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
  },
});
```

- [ ] **Step 2: Verify**

```bash
yarn workspace @sollera/admin tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 3: Commit**

```bash
git add apps/sollera-admin/src/lib/api/client.ts
git commit -m "Add admin axios client singleton"
```

---

## Task 11: Create QueryProvider and wrap admin layout

**Files:**
- Create: `apps/sollera-admin/src/components/query-provider.tsx`
- Modify: `apps/sollera-admin/src/app/layout.tsx`

- [ ] **Step 1: Create query-provider.tsx**

```tsx
// apps/sollera-admin/src/components/query-provider.tsx
"use client";

import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  QueryCache,
} from "@tanstack/react-query";
import { ApiError } from "@sollera/api-client";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: true,
            retry: false,
          },
        },
        queryCache: new QueryCache({
          onError: (err) => {
            if (err instanceof ApiError && err.status === 401) {
              // Already handled by axios interceptor; do nothing here.
              return;
            }
            console.error("[react-query]", err);
          },
        }),
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
```

- [ ] **Step 2: Update layout.tsx**

Replace `apps/sollera-admin/src/app/layout.tsx`:

```tsx
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";
import { QueryProvider } from "@/components/query-provider";

export const metadata = {
  title: "Sollera Admin",
  description: "Sollera administration platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="font-sans bg-slate-50 text-slate-900 antialiased">
          <QueryProvider>
            <Sidebar />
            <div className="ml-64">
              <Header />
              <main className="p-8">{children}</main>
            </div>
          </QueryProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
```

- [ ] **Step 3: Verify**

```bash
yarn workspace @sollera/admin type-check
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
git add apps/sollera-admin/src/components/query-provider.tsx apps/sollera-admin/src/app/layout.tsx
git commit -m "Add QueryProvider and wrap admin layout"
```

---

## Task 12: Wire users page

**Files:**
- Modify: `apps/sollera-admin/src/app/users/page.tsx` (full rewrite)

- [ ] **Step 1: Replace users page**

```tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/lib/api/client";
import type { User } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const columns = [
  {
    key: "name",
    header: "Name",
    render: (item: User) => (
      <div>
        <p className="font-medium text-slate-900">{item.name ?? "—"}</p>
        <p className="text-xs text-slate-500">{item.email}</p>
      </div>
    ),
  },
  {
    key: "role",
    header: "Role",
    render: (item: User) => (
      <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium capitalize text-primary-700">
        {item.role}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: () => <StatusBadge status="active" />,
  },
  {
    key: "joined",
    header: "Joined",
    render: (item: User) => new Date(item.createdAt).toISOString().slice(0, 10),
  },
  {
    key: "actions",
    header: "",
    render: () => (
      <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
        View
      </button>
    ),
  },
];

export default function UsersPage() {
  const { data, error, isPending } = useQuery<User[], Error>({
    queryKey: ["users"],
    queryFn: () => api.users.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage all registered users"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Add User
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load users"}
        </div>
      )}

      {isPending ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-slate-400">
          Loading…
        </div>
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Run dev:
```bash
yarn workspace @sollera/api dev &  # API on 3001
yarn workspace @sollera/admin dev   # admin on 3002
```

In browser at http://localhost:3002/users (signed in as admin):
- Page loads. Either shows seeded users or an error banner.
- If your Clerk user does not have `role: "admin"` in public metadata, you will see a 403 error in the banner (set the metadata per the Setup Note above).

Stop both dev servers.

- [ ] **Step 3: Commit**

```bash
git add apps/sollera-admin/src/app/users/page.tsx
git commit -m "Wire users page to live API via useQuery"
```

---

## Task 13: Wire suppliers page

**Files:**
- Modify: `apps/sollera-admin/src/app/suppliers/page.tsx` (full rewrite)

- [ ] **Step 1: Replace suppliers page**

```tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/lib/api/client";
import type { Supplier } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

const columns = [
  {
    key: "company",
    header: "Company",
    render: (item: Supplier) => (
      <div>
        <p className="font-medium text-slate-900">{item.companyName}</p>
        <p className="text-xs text-slate-500">{item.user?.name ?? "—"}</p>
      </div>
    ),
  },
  {
    key: "email",
    header: "Email",
    render: (item: Supplier) => item.user?.email ?? "—",
  },
  {
    key: "products",
    header: "Products",
    render: (item: Supplier) => (
      <span className="font-mono">{item._count?.products ?? 0}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (item: Supplier) => <StatusBadge status={item.status} />,
  },
  {
    key: "joined",
    header: "Joined",
    render: (item: Supplier) =>
      new Date(item.createdAt).toISOString().slice(0, 10),
  },
  {
    key: "actions",
    header: "",
    render: (item: Supplier) => (
      <div className="flex gap-2">
        {item.status === "pending" ? (
          <>
            <button className="rounded-lg bg-success-50 px-3 py-1.5 text-xs font-medium text-success-600 transition-colors duration-200 hover:bg-success-500 hover:text-white cursor-pointer">
              Approve
            </button>
            <button className="rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-medium text-danger-600 transition-colors duration-200 hover:bg-danger-500 hover:text-white cursor-pointer">
              Reject
            </button>
          </>
        ) : (
          <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
            View
          </button>
        )}
      </div>
    ),
  },
];

export default function SuppliersPage() {
  const { data, error, isPending } = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => api.suppliers.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage marketplace suppliers and approvals"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Invite Supplier
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load suppliers"}
        </div>
      )}

      {isPending ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-slate-400">
          Loading…
        </div>
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Run dev (admin + api). Visit `/suppliers`. Expected: Fresh Farms Co. (active) and Artisan Goods (pending) rows visible.

- [ ] **Step 3: Commit**

```bash
git add apps/sollera-admin/src/app/suppliers/page.tsx
git commit -m "Wire suppliers page to live API via useQuery"
```

---

## Task 14: Wire products page

**Files:**
- Modify: `apps/sollera-admin/src/app/products/page.tsx` (full rewrite)

- [ ] **Step 1: Replace products page**

```tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/lib/api/client";
import type { Product } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

function formatPrice(price: string): string {
  const n = Number(price);
  return Number.isFinite(n)
    ? `$${n.toFixed(2)}`
    : price;
}

const columns = [
  {
    key: "name",
    header: "Product",
    render: (item: Product) => (
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
          <span className="text-xs text-slate-400">IMG</span>
        </div>
        <div>
          <p className="font-medium text-slate-900">{item.name}</p>
          <p className="text-xs text-slate-500">
            {item.supplier?.companyName ?? "—"}
          </p>
        </div>
      </div>
    ),
  },
  {
    key: "category",
    header: "Category",
    render: (item: Product) => (
      <span className="text-sm text-slate-600">
        {item.category?.name ?? "—"}
      </span>
    ),
  },
  {
    key: "price",
    header: "Price",
    render: (item: Product) => (
      <span className="font-mono font-medium">{formatPrice(item.price)}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (item: Product) => <StatusBadge status={item.status} />,
  },
  {
    key: "actions",
    header: "",
    render: () => (
      <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
        Edit
      </button>
    ),
  },
];

export default function ProductsPage() {
  const { data, error, isPending } = useQuery<Product[], Error>({
    queryKey: ["products"],
    queryFn: () => api.products.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage all marketplace products"
        action={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-primary-700 cursor-pointer">
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load products"}
        </div>
      )}

      {isPending ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-slate-400">
          Loading…
        </div>
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Visit `/products`. Expected: 15 products with names like "Organic Avocado Box (12 ct)", supplier names, prices, status badges.

- [ ] **Step 3: Commit**

```bash
git add apps/sollera-admin/src/app/products/page.tsx
git commit -m "Wire products page to live API via useQuery"
```

---

## Task 15: Wire orders page

**Files:**
- Modify: `apps/sollera-admin/src/app/orders/page.tsx` (full rewrite)

- [ ] **Step 1: Replace orders page**

```tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { Order } from "@sollera/api-client";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

function formatMoney(value: string): string {
  const n = Number(value);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : value;
}

const columns = [
  {
    key: "id",
    header: "Order ID",
    render: (item: Order) => (
      <span className="font-mono text-sm font-medium text-primary-600">
        {item.id.slice(0, 8)}
      </span>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    render: (item: Order) => (
      <span className="font-medium text-slate-900">
        {item.user?.name ?? item.user?.email ?? "—"}
      </span>
    ),
  },
  {
    key: "items",
    header: "Items",
    render: (item: Order) => (
      <span className="font-mono">
        {item.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0}
      </span>
    ),
  },
  {
    key: "total",
    header: "Total",
    render: (item: Order) => (
      <span className="font-mono font-medium">{formatMoney(item.total)}</span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (item: Order) => <StatusBadge status={item.status} />,
  },
  {
    key: "date",
    header: "Date",
    render: (item: Order) =>
      new Date(item.createdAt).toISOString().slice(0, 10),
  },
  {
    key: "actions",
    header: "",
    render: () => (
      <button className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer">
        View
      </button>
    ),
  },
];

export default function OrdersPage() {
  const { data, error, isPending } = useQuery<Order[], Error>({
    queryKey: ["orders"],
    queryFn: () => api.orders.list(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Track and manage all marketplace orders"
      />

      {error && (
        <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          {error.message ?? "Failed to load orders"}
        </div>
      )}

      {isPending ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-slate-400">
          Loading…
        </div>
      ) : (
        <DataTable columns={columns} data={data ?? []} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Visit `/orders`. Expected: 10 orders with mixed statuses (completed, shipped, processing, pending, cancelled), customer names from seed.

- [ ] **Step 3: Commit**

```bash
git add apps/sollera-admin/src/app/orders/page.tsx
git commit -m "Wire orders page to live API via useQuery"
```

---

## Task 16: Wire dashboard page

**Files:**
- Modify: `apps/sollera-admin/src/app/page.tsx` (full rewrite)

- [ ] **Step 1: Replace dashboard page**

```tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Users,
  ShoppingCart,
  Truck,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
} from "lucide-react";
import { api } from "@/lib/api/client";
import type { Order, Supplier, User } from "@sollera/api-client";
import { StatCard } from "@/components/stat-card";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { PageHeader } from "@/components/page-header";

function formatMoney(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const orderColumns = [
  {
    key: "id",
    header: "Order ID",
    render: (item: Order) => (
      <span className="font-mono text-sm font-medium text-primary-600">
        {item.id.slice(0, 8)}
      </span>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    render: (item: Order) => item.user?.name ?? item.user?.email ?? "—",
  },
  {
    key: "total",
    header: "Total",
    render: (item: Order) => (
      <span className="font-mono font-medium">
        ${Number(item.total).toFixed(2)}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (item: Order) => <StatusBadge status={item.status} />,
  },
  {
    key: "date",
    header: "Date",
    render: (item: Order) =>
      new Date(item.createdAt).toISOString().slice(0, 10),
  },
];

const supplierColumns = [
  {
    key: "name",
    header: "Company",
    render: (item: Supplier) => (
      <span className="font-medium text-slate-900">{item.companyName}</span>
    ),
  },
  {
    key: "email",
    header: "Email",
    render: (item: Supplier) => item.user?.email ?? "—",
  },
  {
    key: "date",
    header: "Applied",
    render: (item: Supplier) =>
      new Date(item.createdAt).toISOString().slice(0, 10),
  },
  {
    key: "actions",
    header: "",
    render: () => (
      <div className="flex gap-2">
        <button className="rounded-lg bg-success-50 px-3 py-1.5 text-xs font-medium text-success-600 transition-colors duration-200 hover:bg-success-500 hover:text-white cursor-pointer">
          Approve
        </button>
        <button className="rounded-lg bg-danger-50 px-3 py-1.5 text-xs font-medium text-danger-600 transition-colors duration-200 hover:bg-danger-500 hover:text-white cursor-pointer">
          Reject
        </button>
      </div>
    ),
  },
];

export default function DashboardPage() {
  const { data: orders } = useQuery<Order[], Error>({
    queryKey: ["orders"],
    queryFn: () => api.orders.list(),
  });
  const { data: users } = useQuery<User[], Error>({
    queryKey: ["users"],
    queryFn: () => api.users.list(),
  });
  const { data: suppliers } = useQuery<Supplier[], Error>({
    queryKey: ["suppliers"],
    queryFn: () => api.suppliers.list(),
  });

  const totalRevenue = (orders ?? [])
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + Number(o.total), 0);
  const totalOrders = orders?.length ?? 0;
  const activeUsers = users?.length ?? 0;
  const activeSuppliers = (suppliers ?? []).filter(
    (s) => s.status === "active",
  ).length;
  const pendingOrders = (orders ?? []).filter(
    (o) => o.status === "pending",
  ).length;

  const stats = [
    {
      title: "Total Revenue",
      value: formatMoney(totalRevenue),
      change: "—",
      trend: "up" as const,
      icon: DollarSign,
      iconColor: "text-success-600",
      iconBg: "bg-success-50",
    },
    {
      title: "Total Orders",
      value: String(totalOrders),
      change: "—",
      trend: "up" as const,
      icon: ShoppingCart,
      iconColor: "text-primary-600",
      iconBg: "bg-primary-50",
    },
    {
      title: "Active Users",
      value: String(activeUsers),
      change: "—",
      trend: "up" as const,
      icon: Users,
      iconColor: "text-primary-600",
      iconBg: "bg-primary-100",
    },
    {
      title: "Active Suppliers",
      value: String(activeSuppliers),
      change: "—",
      trend: "up" as const,
      icon: Truck,
      iconColor: "text-warning-600",
      iconBg: "bg-warning-50",
    },
  ];

  const recentOrders = (orders ?? []).slice(0, 5);
  const pendingSuppliers = (suppliers ?? []).filter(
    (s) => s.status === "pending",
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your marketplace performance"
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
        <div className="space-y-2 xl:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Orders
            </h2>
            <a
              href="/orders"
              className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer"
            >
              View all
            </a>
          </div>
          <DataTable columns={orderColumns} data={recentOrders} />
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Quick Stats</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-warning-50 p-2">
                <Clock className="h-4 w-4 text-warning-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Pending Orders
                </p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">
                  {pendingOrders}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-primary-50 p-2">
                <TrendingUp className="h-4 w-4 text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Conversion Rate
                </p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">
                  —
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="rounded-lg bg-success-50 p-2">
                <CheckCircle className="h-4 w-4 text-success-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Fulfillment Rate
                </p>
                <p className="text-2xl font-semibold text-slate-900 font-mono">
                  —
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Pending Supplier Approvals
          </h2>
          <a
            href="/suppliers"
            className="text-sm font-medium text-primary-600 transition-colors duration-200 hover:text-primary-700 cursor-pointer"
          >
            View all
          </a>
        </div>
        <DataTable columns={supplierColumns} data={pendingSuppliers} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Visit `/`. Expected:
- Stat cards show real numbers (revenue from completed orders, total orders count, etc.)
- Recent Orders table shows 5 most recent
- Pending Supplier Approvals shows Artisan Goods

- [ ] **Step 3: Commit**

```bash
git add apps/sollera-admin/src/app/page.tsx
git commit -m "Wire admin dashboard to live API via useQuery"
```

---

## Final verification

- [ ] **Step 1: Type-check everything**

```bash
yarn workspace @sollera/api-client type-check
yarn workspace @sollera/admin type-check
yarn workspace @sollera/api type-check
```

Expected: zero errors anywhere.

- [ ] **Step 2: Run lint on admin**

```bash
yarn workspace @sollera/admin lint
```

Expected: zero errors. Warnings about unused vars are acceptable to fix inline if minor. (api-client has no lint script in this iteration.)

- [ ] **Step 3: End-to-end smoke**

```bash
yarn workspace @sollera/api dev &  # 3001
yarn workspace @sollera/admin dev   # 3002
```

In browser at http://localhost:3002 (signed in as a user with `role: "admin"` in Clerk metadata):
- Dashboard renders with seeded numbers.
- `/users` shows ≥1 user (the seeded admin user, plus your real Clerk user once the webhook fires).
- `/suppliers` shows Fresh Farms Co. + Artisan Goods.
- `/products` shows 15 products.
- `/orders` shows 10 orders.

Stop dev servers.
