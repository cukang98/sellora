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
