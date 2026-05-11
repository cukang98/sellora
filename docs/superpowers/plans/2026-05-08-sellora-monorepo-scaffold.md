# Sellora Monorepo Scaffold — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the Sellora monorepo with Turborepo + Yarn workspaces, 4 Next.js apps, and 4 shared packages — ready for feature development.

**Architecture:** Centralized API pattern. Three frontend Next.js apps (`sellora`, `sellora-admin`, `sellora-supplier`) communicate with a single backend Next.js app (`sellora-api`) via a typed HTTP client. Prisma + Neon Postgres lives only in `sellora-api`.

**Tech Stack:** Next.js (App Router), TypeScript (strict), Turborepo, Yarn v1 workspaces, ESLint, Prisma, Clerk (auth), Neon (Postgres)

**Important:** After installing Next.js, read `node_modules/next/dist/docs/` for any API changes before writing Next.js-specific code (per project AGENTS.md).

---

## File Map

### Root

| File | Responsibility |
|------|---------------|
| `package.json` | Yarn workspaces config, root scripts, root devDependencies (turbo) |
| `turbo.json` | Pipeline definitions (build, lint, dev, type-check) |
| `.gitignore` | Ignore node_modules, .next, .env.local, prisma generated |
| `.npmrc` | Yarn/npm config |
| `README.md` | Setup instructions, architecture overview |

### packages/typescript-config/

| File | Responsibility |
|------|---------------|
| `package.json` | Package identity (`@sellora/typescript-config`) |
| `base.json` | Strict shared TS compiler options |
| `nextjs.json` | Extends base, adds Next.js JSX/plugin settings |

### packages/eslint-config/

| File | Responsibility |
|------|---------------|
| `package.json` | Package identity (`@sellora/eslint-config`), deps on eslint plugins |
| `base.js` | Core rules: typescript-eslint |
| `nextjs.js` | Extends base, adds @next/eslint-plugin-next |

### packages/shared/

| File | Responsibility |
|------|---------------|
| `package.json` | Package identity (`@sellora/shared`) |
| `tsconfig.json` | Extends `@sellora/typescript-config/base.json` |
| `src/index.ts` | Barrel export |
| `src/types/roles.ts` | Role enum and type definitions |

### packages/api-client/

| File | Responsibility |
|------|---------------|
| `package.json` | Package identity (`@sellora/api-client`) |
| `tsconfig.json` | Extends `@sellora/typescript-config/base.json` |
| `src/index.ts` | Barrel export |
| `src/client.ts` | Base fetch wrapper stub |

### apps/sellora/ (and sellora-admin, sellora-supplier)

| File | Responsibility |
|------|---------------|
| `package.json` | App identity, Next.js + workspace deps |
| `tsconfig.json` | Extends `@sellora/typescript-config/nextjs.json` |
| `eslint.config.mjs` | Imports `@sellora/eslint-config/nextjs` |
| `next.config.ts` | Next.js config with transpilePackages for workspace deps |
| `src/app/layout.tsx` | Root layout (minimal shell) |
| `src/app/page.tsx` | Home page (placeholder text only) |
| `.env.example` | Documents required env vars |

### apps/sellora-api/

| File | Responsibility |
|------|---------------|
| `package.json` | App identity, Next.js + Prisma + workspace deps |
| `tsconfig.json` | Extends `@sellora/typescript-config/nextjs.json` |
| `eslint.config.mjs` | Imports `@sellora/eslint-config/nextjs` |
| `next.config.ts` | Next.js config |
| `src/app/layout.tsx` | Root layout (minimal — API app has no pages) |
| `src/app/page.tsx` | Simple "Sellora API" text |
| `src/app/api/health/route.ts` | Health check endpoint |
| `prisma/schema.prisma` | Initial data models |
| `.env.example` | Documents required env vars |

---

### Task 1: Root monorepo configuration

**Files:**
- Create: `package.json`
- Create: `turbo.json`
- Create: `.gitignore`
- Create: `.npmrc`

- [ ] **Step 1: Create root `package.json` with Yarn workspaces**

```json
{
  "name": "sellora",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "type-check": "turbo type-check",
    "clean": "turbo clean"
  }
}
```

- [ ] **Step 2: Create `turbo.json`**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "type-check": {
      "dependsOn": ["^build"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "clean": {
      "cache": false
    }
  }
}
```

- [ ] **Step 3: Create `.gitignore`**

```gitignore
# Dependencies
node_modules/

# Next.js
.next/
out/

# Turbo
.turbo/

# Environment
.env
.env.local
.env.*.local

# Prisma
apps/sellora-api/prisma/migrations/**/migration_lock.toml

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Build
dist/
*.tsbuildinfo
```

- [ ] **Step 4: Create `.npmrc`**

```ini
engine-strict=true
```

- [ ] **Step 5: Install Turborepo**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn add turbo -D -W`
Expected: turbo added to root devDependencies, yarn.lock created

- [ ] **Step 6: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add package.json turbo.json .gitignore .npmrc yarn.lock
git commit -m "chore: initialize monorepo with Turborepo + Yarn workspaces"
```

---

### Task 2: Shared TypeScript configuration

**Files:**
- Create: `packages/typescript-config/package.json`
- Create: `packages/typescript-config/base.json`
- Create: `packages/typescript-config/nextjs.json`

- [ ] **Step 1: Create `packages/typescript-config/package.json`**

```json
{
  "name": "@sellora/typescript-config",
  "version": "0.0.0",
  "private": true,
  "files": [
    "base.json",
    "nextjs.json"
  ]
}
```

- [ ] **Step 2: Create `packages/typescript-config/base.json`**

```json
{
  "$schema": "https://json-schema.org/draft/07/schema#",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "esModuleInterop": true,
    "moduleResolution": "bundler",
    "module": "esnext",
    "target": "es2022",
    "lib": ["es2022"],
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "incremental": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `packages/typescript-config/nextjs.json`**

```json
{
  "$schema": "https://json-schema.org/draft/07/schema#",
  "extends": "./base.json",
  "compilerOptions": {
    "jsx": "preserve",
    "lib": ["dom", "dom.iterable", "es2022"],
    "module": "esnext",
    "plugins": [{ "name": "next" }]
  }
}
```

- [ ] **Step 4: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add packages/typescript-config/
git commit -m "chore: add shared TypeScript configuration package"
```

---

### Task 3: Shared ESLint configuration

**Files:**
- Create: `packages/eslint-config/package.json`
- Create: `packages/eslint-config/base.js`
- Create: `packages/eslint-config/nextjs.js`

- [ ] **Step 1: Create `packages/eslint-config/package.json`**

```json
{
  "name": "@sellora/eslint-config",
  "version": "0.0.0",
  "private": true,
  "files": [
    "base.js",
    "nextjs.js"
  ],
  "dependencies": {
    "@next/eslint-plugin-next": "^15",
    "@typescript-eslint/eslint-plugin": "^8",
    "@typescript-eslint/parser": "^8",
    "eslint-plugin-import": "^2"
  }
}
```

- [ ] **Step 2: Create `packages/eslint-config/base.js`**

```js
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

/** @type {import("eslint").Linter.Config[]} */
export default [
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    ignores: [".next/", "node_modules/", "dist/"],
  },
];
```

- [ ] **Step 3: Create `packages/eslint-config/nextjs.js`**

```js
import baseConfig from "./base.js";
import nextPlugin from "@next/eslint-plugin-next";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...baseConfig,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      "@next/next": nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
    },
  },
];
```

- [ ] **Step 4: Install ESLint dependencies**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn install`
Expected: Workspace dependencies resolved (may warn about missing peer deps — this is fine until apps are created)

- [ ] **Step 5: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add packages/eslint-config/
git commit -m "chore: add shared ESLint configuration package"
```

---

### Task 4: Shared types package (@sellora/shared)

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/types/roles.ts`

- [ ] **Step 1: Create `packages/shared/package.json`**

```json
{
  "name": "@sellora/shared",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "@sellora/typescript-config": "*"
  }
}
```

- [ ] **Step 2: Create `packages/shared/tsconfig.json`**

```json
{
  "extends": "@sellora/typescript-config/base.json",
  "compilerOptions": {
    "outDir": "./dist"
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 3: Create `packages/shared/src/types/roles.ts`**

```ts
export const ROLES = {
  CUSTOMER: "customer",
  SUPPLIER: "supplier",
  ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
```

- [ ] **Step 4: Create `packages/shared/src/index.ts`**

```ts
export { ROLES, type Role } from "./types/roles";
```

- [ ] **Step 5: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add packages/shared/
git commit -m "chore: add shared types package with role definitions"
```

---

### Task 5: API client package stub (@sellora/api-client)

**Files:**
- Create: `packages/api-client/package.json`
- Create: `packages/api-client/tsconfig.json`
- Create: `packages/api-client/src/client.ts`
- Create: `packages/api-client/src/index.ts`

- [ ] **Step 1: Create `packages/api-client/package.json`**

```json
{
  "name": "@sellora/api-client",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "@sellora/typescript-config": "*",
    "@sellora/shared": "*"
  }
}
```

- [ ] **Step 2: Create `packages/api-client/tsconfig.json`**

```json
{
  "extends": "@sellora/typescript-config/base.json",
  "compilerOptions": {
    "outDir": "./dist"
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 3: Create `packages/api-client/src/client.ts`**

```ts
export interface ApiClientConfig {
  baseUrl: string;
  token?: string;
}

export function createApiClient(config: ApiClientConfig) {
  const { baseUrl, token } = config;

  async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options?.headers,
    };

    if (token) {
      (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<T>;
  }

  return { request };
}
```

- [ ] **Step 4: Create `packages/api-client/src/index.ts`**

```ts
export { createApiClient, type ApiClientConfig } from "./client";
```

- [ ] **Step 5: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add packages/api-client/
git commit -m "chore: add API client package stub"
```

---

### Task 6: Scaffold sellora-api (backend app)

**Files:**
- Create: `apps/sellora-api/package.json`
- Create: `apps/sellora-api/tsconfig.json`
- Create: `apps/sellora-api/eslint.config.mjs`
- Create: `apps/sellora-api/next.config.ts`
- Create: `apps/sellora-api/src/app/layout.tsx`
- Create: `apps/sellora-api/src/app/page.tsx`
- Create: `apps/sellora-api/src/app/api/health/route.ts`
- Create: `apps/sellora-api/prisma/schema.prisma`
- Create: `apps/sellora-api/.env.example`

**Important:** After `yarn install`, read `apps/sellora-api/node_modules/next/dist/docs/` for any breaking changes before finalizing Next.js files.

- [ ] **Step 1: Create `apps/sellora-api/package.json`**

```json
{
  "name": "@sellora/api",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3001",
    "build": "next build",
    "start": "next start -p 3001",
    "lint": "eslint .",
    "type-check": "tsc --noEmit",
    "clean": "rm -rf .next .turbo node_modules",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:migrate": "prisma migrate dev",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@sellora/shared": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19",
    "@prisma/client": "^6"
  },
  "devDependencies": {
    "@sellora/typescript-config": "*",
    "@sellora/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "prisma": "^6",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sellora-api/tsconfig.json`**

```json
{
  "extends": "@sellora/typescript-config/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    },
    "tsBuildInfoFile": "./.tsbuildinfo"
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `apps/sellora-api/eslint.config.mjs`**

```js
import nextjsConfig from "@sellora/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sellora-api/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sellora/shared"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sellora-api/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: "Sellora API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create `apps/sellora-api/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sellora API</p>;
}
```

- [ ] **Step 7: Create `apps/sellora-api/src/app/api/health/route.ts`**

```ts
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ status: "ok" });
}
```

- [ ] **Step 8: Create `apps/sellora-api/prisma/schema.prisma`**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  clerkId   String   @unique
  email     String   @unique
  name      String?
  role      String   @default("customer")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  orders   Order[]
  supplier Supplier?
}

model Supplier {
  id          String   @id @default(cuid())
  userId      String   @unique
  companyName String
  status      String   @default("pending")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user     User      @relation(fields: [userId], references: [id])
  products Product[]
}

model Category {
  id        String   @id @default(cuid())
  name      String   @unique
  slug      String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  products Product[]
}

model Product {
  id          String   @id @default(cuid())
  supplierId  String
  categoryId  String?
  name        String
  description String?
  price       Decimal  @db.Decimal(10, 2)
  status      String   @default("draft")
  images      String[] @default([])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  supplier   Supplier    @relation(fields: [supplierId], references: [id])
  category   Category?   @relation(fields: [categoryId], references: [id])
  orderItems OrderItem[]
}

model Order {
  id        String   @id @default(cuid())
  userId    String
  status    String   @default("pending")
  total     Decimal  @db.Decimal(10, 2)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user  User        @relation(fields: [userId], references: [id])
  items OrderItem[]
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  productId String
  quantity  Int
  price     Decimal @db.Decimal(10, 2)

  order   Order   @relation(fields: [orderId], references: [id])
  product Product @relation(fields: [productId], references: [id])
}
```

- [ ] **Step 9: Create `apps/sellora-api/.env.example`**

```env
# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# Clerk
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...
```

- [ ] **Step 10: Install dependencies and verify**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn install`
Expected: All workspace dependencies resolve

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && ls apps/sellora-api/node_modules/next/dist/docs/ 2>/dev/null`
Action: If docs exist, read them and adjust any Next.js files accordingly before committing.

- [ ] **Step 11: Verify the API app builds**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn turbo build --filter=@sellora/api`
Expected: Build succeeds

- [ ] **Step 12: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add apps/sellora-api/ yarn.lock
git commit -m "chore: scaffold sellora-api with Next.js, Prisma schema, and health endpoint"
```

---

### Task 7: Scaffold sellora (customer app)

**Files:**
- Create: `apps/sellora/package.json`
- Create: `apps/sellora/tsconfig.json`
- Create: `apps/sellora/eslint.config.mjs`
- Create: `apps/sellora/next.config.ts`
- Create: `apps/sellora/src/app/layout.tsx`
- Create: `apps/sellora/src/app/page.tsx`
- Create: `apps/sellora/.env.example`

- [ ] **Step 1: Create `apps/sellora/package.json`**

```json
{
  "name": "@sellora/web",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "start": "next start -p 3000",
    "lint": "eslint .",
    "type-check": "tsc --noEmit",
    "clean": "rm -rf .next .turbo node_modules"
  },
  "dependencies": {
    "@sellora/shared": "*",
    "@sellora/api-client": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@sellora/typescript-config": "*",
    "@sellora/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sellora/tsconfig.json`**

```json
{
  "extends": "@sellora/typescript-config/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    },
    "tsBuildInfoFile": "./.tsbuildinfo"
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `apps/sellora/eslint.config.mjs`**

```js
import nextjsConfig from "@sellora/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sellora/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sellora/shared", "@sellora/api-client"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sellora/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: "Sellora",
  description: "Your marketplace for quality products",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create `apps/sellora/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sellora</p>;
}
```

- [ ] **Step 7: Create `apps/sellora/.env.example`**

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

- [ ] **Step 8: Install and verify build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn install && yarn turbo build --filter=@sellora/web`
Expected: Build succeeds

- [ ] **Step 9: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add apps/sellora/ yarn.lock
git commit -m "chore: scaffold sellora customer app"
```

---

### Task 8: Scaffold sellora-admin

**Files:**
- Create: `apps/sellora-admin/package.json`
- Create: `apps/sellora-admin/tsconfig.json`
- Create: `apps/sellora-admin/eslint.config.mjs`
- Create: `apps/sellora-admin/next.config.ts`
- Create: `apps/sellora-admin/src/app/layout.tsx`
- Create: `apps/sellora-admin/src/app/page.tsx`
- Create: `apps/sellora-admin/.env.example`

- [ ] **Step 1: Create `apps/sellora-admin/package.json`**

```json
{
  "name": "@sellora/admin",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3002",
    "build": "next build",
    "start": "next start -p 3002",
    "lint": "eslint .",
    "type-check": "tsc --noEmit",
    "clean": "rm -rf .next .turbo node_modules"
  },
  "dependencies": {
    "@sellora/shared": "*",
    "@sellora/api-client": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@sellora/typescript-config": "*",
    "@sellora/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sellora-admin/tsconfig.json`**

```json
{
  "extends": "@sellora/typescript-config/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    },
    "tsBuildInfoFile": "./.tsbuildinfo"
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `apps/sellora-admin/eslint.config.mjs`**

```js
import nextjsConfig from "@sellora/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sellora-admin/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sellora/shared", "@sellora/api-client"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sellora-admin/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: "Sellora Admin",
  description: "Sellora administration platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create `apps/sellora-admin/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sellora Admin</p>;
}
```

- [ ] **Step 7: Create `apps/sellora-admin/.env.example`**

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

- [ ] **Step 8: Install and verify build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn install && yarn turbo build --filter=@sellora/admin`
Expected: Build succeeds

- [ ] **Step 9: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add apps/sellora-admin/ yarn.lock
git commit -m "chore: scaffold sellora-admin app"
```

---

### Task 9: Scaffold sellora-supplier

**Files:**
- Create: `apps/sellora-supplier/package.json`
- Create: `apps/sellora-supplier/tsconfig.json`
- Create: `apps/sellora-supplier/eslint.config.mjs`
- Create: `apps/sellora-supplier/next.config.ts`
- Create: `apps/sellora-supplier/src/app/layout.tsx`
- Create: `apps/sellora-supplier/src/app/page.tsx`
- Create: `apps/sellora-supplier/.env.example`

- [ ] **Step 1: Create `apps/sellora-supplier/package.json`**

```json
{
  "name": "@sellora/supplier",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3003",
    "build": "next build",
    "start": "next start -p 3003",
    "lint": "eslint .",
    "type-check": "tsc --noEmit",
    "clean": "rm -rf .next .turbo node_modules"
  },
  "dependencies": {
    "@sellora/shared": "*",
    "@sellora/api-client": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@sellora/typescript-config": "*",
    "@sellora/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sellora-supplier/tsconfig.json`**

```json
{
  "extends": "@sellora/typescript-config/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    },
    "tsBuildInfoFile": "./.tsbuildinfo"
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `apps/sellora-supplier/eslint.config.mjs`**

```js
import nextjsConfig from "@sellora/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sellora-supplier/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sellora/shared", "@sellora/api-client"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sellora-supplier/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: "Sellora Supplier Portal",
  description: "Sellora supplier management portal",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create `apps/sellora-supplier/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sellora Supplier Portal</p>;
}
```

- [ ] **Step 7: Create `apps/sellora-supplier/.env.example`**

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

- [ ] **Step 8: Install and verify build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn install && yarn turbo build --filter=@sellora/supplier`
Expected: Build succeeds

- [ ] **Step 9: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add apps/sellora-supplier/ yarn.lock
git commit -m "chore: scaffold sellora-supplier app"
```

---

### Task 10: README and full monorepo verification

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

````markdown
# Sellora

E-commerce marketplace monorepo.

## Architecture

```
sellora (customer)     ──┐
sellora-admin          ──┼──→  sellora-api  ──→  Neon (PostgreSQL)
sellora-supplier       ──┘         ↑
                              Clerk (auth)
```

## Apps

| App | Port | Description |
|-----|------|-------------|
| `@sellora/web` | 3000 | Customer-facing marketplace |
| `@sellora/api` | 3001 | Centralized backend API |
| `@sellora/admin` | 3002 | Internal admin platform |
| `@sellora/supplier` | 3003 | Supplier portal |

## Packages

| Package | Description |
|---------|-------------|
| `@sellora/typescript-config` | Shared TypeScript configuration |
| `@sellora/eslint-config` | Shared ESLint configuration |
| `@sellora/shared` | Shared types, constants, utilities |
| `@sellora/api-client` | Typed HTTP client for sellora-api |

## Getting Started

```bash
# Install dependencies
yarn install

# Start all apps in development
yarn dev

# Start a specific app
yarn turbo dev --filter=@sellora/web

# Build all apps
yarn build

# Lint all apps
yarn lint

# Type-check all apps
yarn type-check
```

## Environment Variables

Copy `.env.example` to `.env.local` in each app directory and fill in the values.

## Database

```bash
# Generate Prisma client
yarn turbo db:generate --filter=@sellora/api

# Push schema to database
yarn turbo db:push --filter=@sellora/api

# Run migrations
yarn turbo db:migrate --filter=@sellora/api

# Open Prisma Studio
yarn turbo db:studio --filter=@sellora/api
```
````

- [ ] **Step 2: Run full monorepo build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn turbo build`
Expected: All 4 apps build successfully

- [ ] **Step 3: Run full lint**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn turbo lint`
Expected: No lint errors

- [ ] **Step 4: Run full type-check**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn turbo type-check`
Expected: No type errors

- [ ] **Step 5: Verify dev server starts**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sellora && yarn turbo dev --filter=@sellora/api &` then `sleep 3 && curl http://localhost:3001/api/health`
Expected: `{"status":"ok"}`
Action: Kill the dev server after verification

- [ ] **Step 6: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add README.md
git commit -m "docs: add README with setup instructions"
```

- [ ] **Step 7: Final commit — clean yarn.lock**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sellora
git add -A
git status
# If there are any remaining unstaged files, review and commit
git commit -m "chore: complete monorepo scaffold"
```
