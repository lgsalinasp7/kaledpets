# KaledPets - Plan Index (Sprint 0)
> AI Agent: Any (Codex, Claude, GPT-4, etc.)
> Working directory: `C:\KaledPets`
> Execute plans in order.
> Do not skip a plan without completing its prerequisites.
> Run each plan's verification checklist before marking it done.
> Last updated: 2026-05-27

## Sprint 0 Plans

| Plan | Title | Agent | Prerequisite | Status |
|---|---|---|---|---|
| 01 | Scaffold Next.js 16 | Dev | None | Completed |
| 02 | Neon + Prisma Schema | Dev | Plan 01 | Defined |
| 03 | Vercel Project Setup | Infra | Plan 01 | Defined |
| 04 | Auth JWT + Cookies | Dev | Plan 02 | Defined |
| 05 | Middleware Multi-tenant | Dev | Plan 04 | Defined |
| 06 | Seed Demo Tenant | Dev | Plan 02 | Defined |
| 07 | Layout Shell | Dev | Plan 04, 05 | Defined |

## Existing plan files

- `plan/01-scaffold-nextjs.md`
- `plan/02-neon-prisma.md`
- `plan/03-vercel-setup.md`
- `plan/04-auth-jwt.md`
- `plan/05-middleware-multitenant.md`
- `plan/06-seed-demo.md`
- `plan/07-layout-shell.md`

## Final target structure

```text
C:\KaledPets\
+-- .claude/              # Agent configs (do not modify)
+-- plan/                 # Execution plans
+-- prisma/
|   +-- schema.prisma
|   +-- seed.ts
+-- src/
|   +-- app/
|   |   +-- api/auth/login/route.ts
|   |   +-- api/auth/logout/route.ts
|   |   +-- api/auth/me/route.ts
|   |   +-- (auth)/login/page.tsx
|   |   +-- (tenant)/layout.tsx
|   |   +-- (tenant)/dashboard/page.tsx
|   |   +-- globals.css
|   |   +-- layout.tsx
|   +-- components/ui/
|   +-- lib/
|   |   +-- auth.ts
|   |   +-- session.ts
|   |   +-- prisma.ts
|   |   +-- tenant-fetch.ts
|   |   +-- api-logger.ts
|   |   +-- cn.ts
|   +-- middleware.ts
|   +-- modules/
|   +-- types/index.ts
|   +-- hooks/
+-- visily/               # Design exports (do not modify)
+-- .env                  # gitignored
+-- .env.local            # gitignored
+-- .gitignore
+-- CLAUDE.md
+-- package.json
+-- tsconfig.json
```

## Non-negotiable rules for all plans

1. No `any`; use specific types or `unknown` with type guards.
2. No `import * as React`; import only what is used.
3. No `forwardRef`; React 19 uses `ref` as a regular prop.
4. API responses must follow `{ success: boolean, data?, message?, error? }`.
5. Auth wrappers must come from `@/lib/auth`.
6. API logging must use `@/lib/api-logger`.
7. Do not use `console.log` or `console.error` inside API routes.
8. Server-side services must include `import "server-only"` at the top.
9. Client components must use `tenantFetch()` instead of raw `fetch()`.
10. After each plan, `npm run build` must pass with zero errors.

## Required environment variables

```env
DATABASE_URL=postgresql://user:password@host/neondb?sslmode=require
JWT_SECRET=<random string, min 32 chars>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Brand tokens

```text
Primary color: #534AB7
Background: #09090b
Foreground: #fafafa
Border radius: 0.625rem (10px)
Font: Geist Sans / Geist Mono
```
