# Sollera Monorepo Scaffold — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the Sollera monorepo with Turborepo + Yarn workspaces, 4 Next.js apps, and 4 shared packages — ready for feature development.

**Architecture:** Centralized API pattern. Three frontend Next.js apps (`sollera`, `sollera-admin`, `sollera-supplier`) communicate with a single backend Next.js app (`sollera-api`) via a typed HTTP client. Prisma + Neon Postgres lives only in `sollera-api`.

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
| `package.json` | Package identity (`@sollera/typescript-config`) |
| `base.json` | Strict shared TS compiler options |
| `nextjs.json` | Extends base, adds Next.js JSX/plugin settings |

### packages/eslint-config/

| File | Responsibility |
|------|---------------|
| `package.json` | Package identity (`@sollera/eslint-config`), deps on eslint plugins |
| `base.js` | Core rules: typescript-eslint |
| `nextjs.js` | Extends base, adds @next/eslint-plugin-next |

### packages/shared/

| File | Responsibility |
|------|---------------|
| `package.json` | Package identity (`@sollera/shared`) |
| `tsconfig.json` | Extends `@sollera/typescript-config/base.json` |
| `src/index.ts` | Barrel export |
| `src/types/roles.ts` | Role enum and type definitions |

### packages/api-client/

| File | Responsibility |
|------|---------------|
| `package.json` | Package identity (`@sollera/api-client`) |
| `tsconfig.json` | Extends `@sollera/typescript-config/base.json` |
| `src/index.ts` | Barrel export |
| `src/client.ts` | Base fetch wrapper stub |

### apps/sollera/ (and sollera-admin, sollera-supplier)

| File | Responsibility |
|------|---------------|
| `package.json` | App identity, Next.js + workspace deps |
| `tsconfig.json` | Extends `@sollera/typescript-config/nextjs.json` |
| `eslint.config.mjs` | Imports `@sollera/eslint-config/nextjs` |
| `next.config.ts` | Next.js config with transpilePackages for workspace deps |
| `src/app/layout.tsx` | Root layout (minimal shell) |
| `src/app/page.tsx` | Home page (placeholder text only) |
| `.env.example` | Documents required env vars |

### apps/sollera-api/

| File | Responsibility |
|------|---------------|
| `package.json` | App identity, Next.js + Prisma + workspace deps |
| `tsconfig.json` | Extends `@sollera/typescript-config/nextjs.json` |
| `eslint.config.mjs` | Imports `@sollera/eslint-config/nextjs` |
| `next.config.ts` | Next.js config |
| `src/app/layout.tsx` | Root layout (minimal — API app has no pages) |
| `src/app/page.tsx` | Simple "Sollera API" text |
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
  "name": "sollera",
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
apps/sollera-api/prisma/migrations/**/migration_lock.toml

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

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn add turbo -D -W`
Expected: turbo added to root devDependencies, yarn.lock created

- [ ] **Step 6: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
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
  "name": "@sollera/typescript-config",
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
cd /Users/ck/Desktop/Workspace/side-projects/sollera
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
  "name": "@sollera/eslint-config",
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

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn install`
Expected: Workspace dependencies resolved (may warn about missing peer deps — this is fine until apps are created)

- [ ] **Step 5: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add packages/eslint-config/
git commit -m "chore: add shared ESLint configuration package"
```

---

### Task 4: Shared types package (@sollera/shared)

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/types/roles.ts`

- [ ] **Step 1: Create `packages/shared/package.json`**

```json
{
  "name": "@sollera/shared",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "@sollera/typescript-config": "*"
  }
}
```

- [ ] **Step 2: Create `packages/shared/tsconfig.json`**

```json
{
  "extends": "@sollera/typescript-config/base.json",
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
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add packages/shared/
git commit -m "chore: add shared types package with role definitions"
```

---

### Task 5: API client package stub (@sollera/api-client)

**Files:**
- Create: `packages/api-client/package.json`
- Create: `packages/api-client/tsconfig.json`
- Create: `packages/api-client/src/client.ts`
- Create: `packages/api-client/src/index.ts`

- [ ] **Step 1: Create `packages/api-client/package.json`**

```json
{
  "name": "@sollera/api-client",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "@sollera/typescript-config": "*",
    "@sollera/shared": "*"
  }
}
```

- [ ] **Step 2: Create `packages/api-client/tsconfig.json`**

```json
{
  "extends": "@sollera/typescript-config/base.json",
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
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add packages/api-client/
git commit -m "chore: add API client package stub"
```

---

### Task 6: Scaffold sollera-api (backend app)

**Files:**
- Create: `apps/sollera-api/package.json`
- Create: `apps/sollera-api/tsconfig.json`
- Create: `apps/sollera-api/eslint.config.mjs`
- Create: `apps/sollera-api/next.config.ts`
- Create: `apps/sollera-api/src/app/layout.tsx`
- Create: `apps/sollera-api/src/app/page.tsx`
- Create: `apps/sollera-api/src/app/api/health/route.ts`
- Create: `apps/sollera-api/prisma/schema.prisma`
- Create: `apps/sollera-api/.env.example`

**Important:** After `yarn install`, read `apps/sollera-api/node_modules/next/dist/docs/` for any breaking changes before finalizing Next.js files.

- [ ] **Step 1: Create `apps/sollera-api/package.json`**

```json
{
  "name": "@sollera/api",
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
    "@sollera/shared": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19",
    "@prisma/client": "^6"
  },
  "devDependencies": {
    "@sollera/typescript-config": "*",
    "@sollera/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "prisma": "^6",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sollera-api/tsconfig.json`**

```json
{
  "extends": "@sollera/typescript-config/nextjs.json",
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

- [ ] **Step 3: Create `apps/sollera-api/eslint.config.mjs`**

```js
import nextjsConfig from "@sollera/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sollera-api/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sollera/shared"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sollera-api/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: "Sollera API",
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

- [ ] **Step 6: Create `apps/sollera-api/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sollera API</p>;
}
```

- [ ] **Step 7: Create `apps/sollera-api/src/app/api/health/route.ts`**

```ts
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ status: "ok" });
}
```

- [ ] **Step 8: Create `apps/sollera-api/prisma/schema.prisma`**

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

- [ ] **Step 9: Create `apps/sollera-api/.env.example`**

```env
# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# Clerk
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...
```

- [ ] **Step 10: Install dependencies and verify**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn install`
Expected: All workspace dependencies resolve

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && ls apps/sollera-api/node_modules/next/dist/docs/ 2>/dev/null`
Action: If docs exist, read them and adjust any Next.js files accordingly before committing.

- [ ] **Step 11: Verify the API app builds**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn turbo build --filter=@sollera/api`
Expected: Build succeeds

- [ ] **Step 12: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add apps/sollera-api/ yarn.lock
git commit -m "chore: scaffold sollera-api with Next.js, Prisma schema, and health endpoint"
```

---

### Task 7: Scaffold sollera (customer app)

**Files:**
- Create: `apps/sollera/package.json`
- Create: `apps/sollera/tsconfig.json`
- Create: `apps/sollera/eslint.config.mjs`
- Create: `apps/sollera/next.config.ts`
- Create: `apps/sollera/src/app/layout.tsx`
- Create: `apps/sollera/src/app/page.tsx`
- Create: `apps/sollera/.env.example`

- [ ] **Step 1: Create `apps/sollera/package.json`**

```json
{
  "name": "@sollera/web",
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
    "@sollera/shared": "*",
    "@sollera/api-client": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@sollera/typescript-config": "*",
    "@sollera/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sollera/tsconfig.json`**

```json
{
  "extends": "@sollera/typescript-config/nextjs.json",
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

- [ ] **Step 3: Create `apps/sollera/eslint.config.mjs`**

```js
import nextjsConfig from "@sollera/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sollera/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sollera/shared", "@sollera/api-client"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sollera/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: "Sollera",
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

- [ ] **Step 6: Create `apps/sollera/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sollera</p>;
}
```

- [ ] **Step 7: Create `apps/sollera/.env.example`**

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

- [ ] **Step 8: Install and verify build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn install && yarn turbo build --filter=@sollera/web`
Expected: Build succeeds

- [ ] **Step 9: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add apps/sollera/ yarn.lock
git commit -m "chore: scaffold sollera customer app"
```

---

### Task 8: Scaffold sollera-admin

**Files:**
- Create: `apps/sollera-admin/package.json`
- Create: `apps/sollera-admin/tsconfig.json`
- Create: `apps/sollera-admin/eslint.config.mjs`
- Create: `apps/sollera-admin/next.config.ts`
- Create: `apps/sollera-admin/src/app/layout.tsx`
- Create: `apps/sollera-admin/src/app/page.tsx`
- Create: `apps/sollera-admin/.env.example`

- [ ] **Step 1: Create `apps/sollera-admin/package.json`**

```json
{
  "name": "@sollera/admin",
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
    "@sollera/shared": "*",
    "@sollera/api-client": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@sollera/typescript-config": "*",
    "@sollera/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sollera-admin/tsconfig.json`**

```json
{
  "extends": "@sollera/typescript-config/nextjs.json",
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

- [ ] **Step 3: Create `apps/sollera-admin/eslint.config.mjs`**

```js
import nextjsConfig from "@sollera/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sollera-admin/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sollera/shared", "@sollera/api-client"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sollera-admin/src/app/layout.tsx`**

```tsx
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create `apps/sollera-admin/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sollera Admin</p>;
}
```

- [ ] **Step 7: Create `apps/sollera-admin/.env.example`**

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

- [ ] **Step 8: Install and verify build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn install && yarn turbo build --filter=@sollera/admin`
Expected: Build succeeds

- [ ] **Step 9: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add apps/sollera-admin/ yarn.lock
git commit -m "chore: scaffold sollera-admin app"
```

---

### Task 9: Scaffold sollera-supplier

**Files:**
- Create: `apps/sollera-supplier/package.json`
- Create: `apps/sollera-supplier/tsconfig.json`
- Create: `apps/sollera-supplier/eslint.config.mjs`
- Create: `apps/sollera-supplier/next.config.ts`
- Create: `apps/sollera-supplier/src/app/layout.tsx`
- Create: `apps/sollera-supplier/src/app/page.tsx`
- Create: `apps/sollera-supplier/.env.example`

- [ ] **Step 1: Create `apps/sollera-supplier/package.json`**

```json
{
  "name": "@sollera/supplier",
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
    "@sollera/shared": "*",
    "@sollera/api-client": "*",
    "next": "^15",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@sollera/typescript-config": "*",
    "@sollera/eslint-config": "*",
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2: Create `apps/sollera-supplier/tsconfig.json`**

```json
{
  "extends": "@sollera/typescript-config/nextjs.json",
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

- [ ] **Step 3: Create `apps/sollera-supplier/eslint.config.mjs`**

```js
import nextjsConfig from "@sollera/eslint-config/nextjs.js";

export default [...nextjsConfig];
```

- [ ] **Step 4: Create `apps/sollera-supplier/next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sollera/shared", "@sollera/api-client"],
};

export default nextConfig;
```

- [ ] **Step 5: Create `apps/sollera-supplier/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: "Sollera Supplier Portal",
  description: "Sollera supplier management portal",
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

- [ ] **Step 6: Create `apps/sollera-supplier/src/app/page.tsx`**

```tsx
export default function Home() {
  return <p>Sollera Supplier Portal</p>;
}
```

- [ ] **Step 7: Create `apps/sollera-supplier/.env.example`**

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

- [ ] **Step 8: Install and verify build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn install && yarn turbo build --filter=@sollera/supplier`
Expected: Build succeeds

- [ ] **Step 9: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add apps/sollera-supplier/ yarn.lock
git commit -m "chore: scaffold sollera-supplier app"
```

---

### Task 10: README and full monorepo verification

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

````markdown
# Sollera

E-commerce marketplace monorepo.

## Architecture

```
sollera (customer)     ──┐
sollera-admin          ──┼──→  sollera-api  ──→  Neon (PostgreSQL)
sollera-supplier       ──┘         ↑
                              Clerk (auth)
```

## Apps

| App | Port | Description |
|-----|------|-------------|
| `@sollera/web` | 3000 | Customer-facing marketplace |
| `@sollera/api` | 3001 | Centralized backend API |
| `@sollera/admin` | 3002 | Internal admin platform |
| `@sollera/supplier` | 3003 | Supplier portal |

## Packages

| Package | Description |
|---------|-------------|
| `@sollera/typescript-config` | Shared TypeScript configuration |
| `@sollera/eslint-config` | Shared ESLint configuration |
| `@sollera/shared` | Shared types, constants, utilities |
| `@sollera/api-client` | Typed HTTP client for sollera-api |

## Getting Started

```bash
# Install dependencies
yarn install

# Start all apps in development
yarn dev

# Start a specific app
yarn turbo dev --filter=@sollera/web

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
yarn turbo db:generate --filter=@sollera/api

# Push schema to database
yarn turbo db:push --filter=@sollera/api

# Run migrations
yarn turbo db:migrate --filter=@sollera/api

# Open Prisma Studio
yarn turbo db:studio --filter=@sollera/api
```
````

- [ ] **Step 2: Run full monorepo build**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn turbo build`
Expected: All 4 apps build successfully

- [ ] **Step 3: Run full lint**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn turbo lint`
Expected: No lint errors

- [ ] **Step 4: Run full type-check**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn turbo type-check`
Expected: No type errors

- [ ] **Step 5: Verify dev server starts**

Run: `cd /Users/ck/Desktop/Workspace/side-projects/sollera && yarn turbo dev --filter=@sollera/api &` then `sleep 3 && curl http://localhost:3001/api/health`
Expected: `{"status":"ok"}`
Action: Kill the dev server after verification

- [ ] **Step 6: Commit**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add README.md
git commit -m "docs: add README with setup instructions"
```

- [ ] **Step 7: Final commit — clean yarn.lock**

```bash
cd /Users/ck/Desktop/Workspace/side-projects/sollera
git add -A
git status
# If there are any remaining unstaged files, review and commit
git commit -m "chore: complete monorepo scaffold"
```
