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
