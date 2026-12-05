# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev          # dev server with Turbopack
pnpm build        # production build
pnpm lint         # ESLint
pnpm format       # Prettier (writes in-place)

# Prisma (schema lives at src/prisma/schema.prisma, not prisma/)
pnpm prisma migrate dev --schema=src/prisma/schema.prisma
pnpm prisma studio --schema=src/prisma/schema.prisma
pnpm prisma generate --schema=src/prisma/schema.prisma
```

No test suite exists yet.

## Environment Variables

```
POSTGRES_PRISMA_URL        # pooled connection (Prisma runtime)
POSTGRES_URL_NON_POOLING   # direct connection (migrations)
GITHUB_CLIENT_ID           # OAuth app client ID (GITHUB_ID also accepted)
GITHUB_CLIENT_SECRET       # OAuth app client secret
NEXTAUTH_SECRET            # JWT signing secret
NEXTAUTH_URL               # canonical URL (e.g. http://localhost:3000)
```

## Architecture

Next.js 15 (Pages Router) + Chakra UI v2 + Prisma + NextAuth v4 + PostgreSQL.

### Auth flow

`middleware.ts` guards all non-API routes. Unauthenticated users hitting `/`, `/profile`, `/pinned`, or `/category/*` are redirected to `/landing`. Authenticated users hitting `/landing` are redirected to `/`. `DashboardLayout` adds a client-side session check as a secondary guard.

Auth provider: **GitHub OAuth only** (`src/pages/api/auth/[...nextauth].ts`). Prisma adapter stores sessions/accounts in the DB.

### Layout pattern

Pages assign a static `Layout` property:

```tsx
Home.Layout = DashboardLayout;
```

`_app.tsx` reads `Component.Layout` and wraps accordingly. Pages without a Layout render bare. `DashboardLayout` renders `SidebarWithHeader`; `BasicLayout` is a simpler wrapper.

### Data fetching

All dashboard pages use `getServerSideProps` — they call Prisma directly (no API layer for reads). The session is retrieved via `getServerSession(req, res, authOptions)`.

Mutations (create/edit/delete/pin links, create categories) go through REST API routes under `src/pages/api/`.

### API routes

| Route | Methods | Purpose |
|---|---|---|
| `/api/link` | POST | Create link |
| `/api/link/[id]` | PUT, DELETE | Edit / delete link |
| `/api/category` | GET, POST | List / create categories |
| `/api/category/[name]/links` | GET | Links filtered by category |
| `/api/link/lookup` | GET | Find user's link by `?url=` (extension duplicate detection) |
| `/api/token` | GET, POST, DELETE | Extension API token status / generate / revoke |

Auth: all routes accept either a NextAuth session cookie or a bearer API token (`Authorization: Bearer plk_…`) via `getAuthUser` in `src/utils/apiAuth.ts` — except `/api/token`, which is session-only (a token must not mint tokens). Tokens are stored as SHA-256 hashes on `User.apiTokenHash`, one token per user, generated from the Profile page.

### Browser extension

`extension/` is a separate pnpm workspace package (WXT + React, Chrome MV3). It talks to the API with a bearer token — no cookies. `cd extension && pnpm build` outputs to `extension/.output/chrome-mv3`; see `extension/README.md`.

### Design tokens

All colors are in `src/styles/tokens.ts` exported as `T`. Import as `import { T } from "@/styles/tokens"` and use inline: `color={T.muted}`. The palette is dark-only (no light mode).

### Key conventions

- `SerializedLink` (in `src/types/types.ts`) is the client-safe shape — `createdAt` is an ISO string, not a `Date`. Prisma types (`LinkWithCategory`) are used server-side only.
- `src/utils/linkHelpers.ts` has shared display utilities: `getInitials`, `getAvatarColor`, `getDomain`, `formatDate`.
- Pagination is page-number based (query param `?page=N`), 12 links per page.
- `router.replace(router.asPath)` is the refetch pattern after mutations (no client-side cache invalidation library).
