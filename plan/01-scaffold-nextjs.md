# Plan 01 — Scaffold Next.js 16
> Project: KaledPets | Agent: Dev | Sprint: 0
> Requires: Nothing (first plan)
> Working directory: C:\KaledPets
> Last updated: 2026-05-27

## Goal
Create the base Next.js 16 project in `C:\KaledPets\` with TypeScript strict mode, Tailwind CSS 4, shadcn/ui, Prisma, Zod v4, Zustand 5, and the complete folder structure. No business logic — just the shell, config, and core lib files.

## Context
- `C:\KaledPets\` already contains: `.claude/`, `visily/`, `CLAUDE.md`, `plan/`
- These existing files/folders must NOT be deleted or modified
- Git will be initialized here (the directory is NOT a git repo yet)
- After this plan: `npm run build` must pass, `npm run dev` must show a dark page with "KaledPets" in purple

## Stack
- Next.js 16 (App Router + Turbopack)
- React 19
- TypeScript 5.x (strict)
- Tailwind CSS 4 (NOT v3 — different setup)
- shadcn/ui (latest, configured for Tailwind 4)
- Zod v4 (`z.email()` not `z.string().email()`)
- Zustand 5
- Prisma 6 + `@prisma/client`
- jose 5 (JWT — edge-compatible, NOT jsonwebtoken)
- bcryptjs (password hashing)

---

## Step 1: Initialize Git

```powershell
cd C:\KaledPets
git init
git branch -M main
```

---

## Step 2: Create .gitignore

Create file `C:\KaledPets\.gitignore`:

```
# Dependencies
/node_modules
/.pnp
.pnp.js

# Next.js
/.next/
/out/
/build

# Env files — NEVER commit these
.env
.env.local
.env.*.local

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# TypeScript
*.tsbuildinfo
next-env.d.ts

# OS
.DS_Store
*.pem
Thumbs.db

# Vercel
.vercel

# Visily design exports (not code)
/visily/

# Turbopack
.turbo
```

---

## Step 3: Run create-next-app

Run this command. If prompted "directory contains files that could conflict", answer **y**:

```powershell
npx create-next-app@16 . --typescript --app --src-dir --import-alias "@/*" --turbopack --no-eslint --yes
```

**Flags explained**:
- `--typescript` — TypeScript project
- `--app` — App Router (not Pages Router)
- `--src-dir` — use `src/` directory
- `--import-alias "@/*"` — `@/` maps to `src/`
- `--turbopack` — faster dev server
- `--no-eslint` — we add our own config later
- `--yes` — skip interactive prompts
- **NO `--tailwind`** — we install Tailwind CSS 4 manually (v4 setup is different)

After this completes, verify that these were created:
- `package.json`
- `tsconfig.json`
- `src/app/layout.tsx`
- `src/app/page.tsx`

---

## Step 4: Clean up default files

Delete auto-generated files we will replace:

```powershell
Remove-Item src\app\globals.css -ErrorAction SilentlyContinue
Remove-Item public\next.svg -ErrorAction SilentlyContinue
Remove-Item public\vercel.svg -ErrorAction SilentlyContinue
```

Keep `src/app/layout.tsx` and `src/app/page.tsx` — we will overwrite them in later steps.

---

## Step 5: Update package.json

Replace the entire `package.json` with this content:

```json
{
  "name": "kaledpets",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "type-check": "tsc --noEmit",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:seed": "tsx prisma/seed.ts",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "next": "^16.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zod": "^4.0.0",
    "zustand": "^5.0.0",
    "@prisma/client": "^6.0.0",
    "jose": "^5.0.0",
    "bcryptjs": "^2.4.3",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/postcss": "^4.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/bcryptjs": "^2.4.6",
    "prisma": "^6.0.0",
    "tsx": "^4.0.0"
  }
}
```

---

## Step 6: Install all dependencies

```powershell
npm install
```

Wait for this to complete fully before continuing.

---

## Step 7: Configure TypeScript (tsconfig.json)

Replace the entire `tsconfig.json` with:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

---

## Step 8: Configure Tailwind CSS 4

**Tailwind 4 uses CSS-based config (NO tailwind.config.js)**

**8a. Delete old tailwind config if create-next-app created one:**

```powershell
Remove-Item tailwind.config.js -ErrorAction SilentlyContinue
Remove-Item tailwind.config.ts -ErrorAction SilentlyContinue
```

**8b. Create `postcss.config.mjs`** (overwrite if exists):

```javascript
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

**8c. Create `src/app/globals.css`:**

```css
@import "tailwindcss";

@theme {
  /* KaledPets brand colors */
  --color-primary: #534ab7;
  --color-primary-foreground: #ffffff;

  /* Dark mode base (default) */
  --color-background: #09090b;
  --color-foreground: #fafafa;
  --color-card: #09090b;
  --color-card-foreground: #fafafa;
  --color-popover: #09090b;
  --color-popover-foreground: #fafafa;
  --color-secondary: #27272a;
  --color-secondary-foreground: #fafafa;
  --color-muted: #27272a;
  --color-muted-foreground: #a1a1aa;
  --color-accent: #27272a;
  --color-accent-foreground: #fafafa;
  --color-destructive: #ef4444;
  --color-destructive-foreground: #fafafa;
  --color-border: #27272a;
  --color-input: #27272a;
  --color-ring: #534ab7;

  /* Typography */
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);

  /* Shape */
  --radius: 0.625rem;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

* {
  margin: 0;
  padding: 0;
}

html {
  color-scheme: dark;
  -webkit-text-size-adjust: 100%;
}

body {
  background-color: var(--color-background);
  color: var(--color-foreground);
  font-family: var(--font-sans);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
```

---

## Step 9: Initialize shadcn/ui

```powershell
npx shadcn@latest init --defaults
```

**If it asks questions, answer:**
- Style: **Default**
- Base color: **Neutral** (or Zinc)
- CSS variables: **Yes**
- Overwrite globals.css: **NO** (we already set it up)

After init, `components.json` should appear in the root.

---

## Step 10: Install essential shadcn components

```powershell
npx shadcn@latest add button input label card badge avatar dropdown-menu separator sheet tooltip
```

This installs the components needed for the layout shell (Plan 07).

---

## Step 11: Create folder structure

```powershell
New-Item -ItemType Directory -Force src\modules
New-Item -ItemType Directory -Force src\hooks
New-Item -ItemType Directory -Force src\types

# Placeholder so git tracks the empty folders
"" | Out-File -FilePath src\modules\.gitkeep -Encoding utf8
"" | Out-File -FilePath src\hooks\.gitkeep -Encoding utf8
```

---

## Step 12: Create `src/lib/cn.ts`

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

## Step 13: Create `src/lib/prisma.ts`

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
```

---

## Step 14: Create `src/lib/api-logger.ts`

```typescript
type LogLevel = "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  route: string;
  method?: string;
  tenantId?: string;
  userId?: string;
  duration?: number;
  message: string;
  error?: string;
}

function log(entry: LogEntry): void {
  const output = JSON.stringify({
    timestamp: new Date().toISOString(),
    ...entry,
    error:
      entry.error instanceof Error ? entry.error.message : entry.error,
  });
  if (entry.level === "error") {
    console.error(output);
  } else {
    console.log(output);
  }
}

export function logApiStart(
  route: string,
  method: string,
  extra?: Partial<LogEntry>
): void {
  log({ level: "info", route, method, message: "start", ...extra });
}

export function logApiSuccess(
  route: string,
  method: string,
  duration: number,
  extra?: Partial<LogEntry>
): void {
  log({ level: "info", route, method, duration, message: "success", ...extra });
}

export function logApiError(
  route: string,
  method: string,
  error: unknown,
  extra?: Partial<LogEntry>
): void {
  log({
    level: "error",
    route,
    method,
    message: "error",
    error: error instanceof Error ? error.message : String(error),
    ...extra,
  });
}
```

---

## Step 15: Create `src/lib/tenant-fetch.ts`

```typescript
"use client";

type FetchOptions = Parameters<typeof fetch>[1];

export async function tenantFetch(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const hostname = window.location.hostname;
  const parts = hostname.split(".");
  const slug = parts.length > 1 ? (parts[0] ?? "demo") : "demo";

  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-tenant-slug": slug,
      ...(options.headers as Record<string, string> | undefined),
    },
  });
}
```

---

## Step 16: Create `src/types/index.ts`

```typescript
export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "RECEPCION"
  | "VETERINARIO"
  | "GROOMER";

export type Species = "PERRO" | "GATO" | "AVE" | "CONEJO" | "OTRO";

export type PetSize = "PEQUENO" | "MEDIANO" | "GRANDE" | "EXTRA_GRANDE";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
  tenantId: string;
  tenantSlug: string;
}
```

---

## Step 17: Create `src/app/page.tsx`

```typescript
export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold" style={{ color: "#534ab7" }}>
          KaledPets
        </h1>
        <p className="mt-2 text-muted-foreground">
          Sistema de gestión veterinaria
        </p>
      </div>
    </main>
  );
}
```

---

## Step 18: Update `src/app/layout.tsx`

Replace the entire file with:

```typescript
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KaledPets",
  description: "Sistema de gestión veterinaria multi-tenant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
```

---

## Step 19: Initialize Prisma

```powershell
npx prisma init --datasource-provider postgresql
```

This creates:
- `prisma/schema.prisma` (with placeholder DATABASE_URL)
- `.env` (gitignored — contains DATABASE_URL placeholder)

**Verify that `.env` is in `.gitignore`** — it should be from Step 2.

Do NOT add the real DATABASE_URL yet (that's Plan 02).

---

## Step 20: Create `.env.example`

Create `C:\KaledPets\.env.example` (this file IS committed, it's just a template):

```
# Copy this file to .env.local and fill in the values
DATABASE_URL=postgresql://user:password@host/neondb?sslmode=require
JWT_SECRET=change-this-to-a-random-string-of-at-least-32-characters
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Step 21: Run build verification

```powershell
npm run build
```

**Expected**: Build completes with no errors. Output shows page `/` as static.

If errors appear, fix them before continuing. Common issues:
- Missing peer dependencies: run `npm install` again
- Type errors in generated files: check `tsconfig.json` exclude list

Also run type-check:

```powershell
npm run type-check
```

**Expected**: No output (0 errors).

---

## Step 22: Run dev server

```powershell
npm run dev
```

Open browser at `http://localhost:3000`.

**Expected**: Dark background, "KaledPets" text in purple (#534ab7), subtitle in gray.

Press Ctrl+C to stop.

---

## Step 23: Initial git commit

```powershell
git add -A
git commit -m "feat: scaffold Next.js 16 con configuracion base

Stack: Next.js 16 + React 19 + TypeScript strict + Tailwind 4 + shadcn/ui
Deps: Zod v4, Zustand 5, Prisma 6, jose 5, bcryptjs
Libs: cn, prisma singleton, tenant-fetch, api-logger
Types: Role, Species, PetSize, ApiResponse, SessionPayload

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Files Created/Modified Summary

| File | Action |
|---|---|
| `.gitignore` | Created |
| `.env.example` | Created |
| `package.json` | Replaced |
| `tsconfig.json` | Replaced |
| `postcss.config.mjs` | Created/Replaced |
| `src/app/globals.css` | Created (Tailwind 4 theme) |
| `src/app/layout.tsx` | Replaced |
| `src/app/page.tsx` | Created |
| `src/lib/cn.ts` | Created |
| `src/lib/prisma.ts` | Created |
| `src/lib/api-logger.ts` | Created |
| `src/lib/tenant-fetch.ts` | Created |
| `src/types/index.ts` | Created |
| `src/modules/.gitkeep` | Created |
| `src/hooks/.gitkeep` | Created |
| `prisma/schema.prisma` | Created (empty, Plan 02 fills it) |
| `.env` | Created by Prisma (gitignored) |
| `components.json` | Created by shadcn |
| `src/components/ui/*` | Created by shadcn |

---

## Verification Checklist

- [ ] `npm run build` → 0 errors, 0 TypeScript errors
- [ ] `npm run type-check` → 0 errors
- [ ] `npm run dev` → app loads at `localhost:3000`
- [ ] Dark background (#09090b) visible
- [ ] "KaledPets" text in purple (#534ab7)
- [ ] `src/lib/prisma.ts` exists
- [ ] `src/lib/api-logger.ts` exists
- [ ] `src/lib/tenant-fetch.ts` exists
- [ ] `src/types/index.ts` exports `Role`, `ApiResponse`, `SessionPayload`
- [ ] No `any` in any created file (check with grep: `grep -r ": any" src/lib/`)
- [ ] `.env` is gitignored (run: `git status` — `.env` should NOT appear)
- [ ] Initial commit exists (`git log --oneline` shows 1 commit)

---

## Report to PO

Include in your report:
1. `npm run build` result (PASS / FAIL + errors if any)
2. `npm run type-check` result (0 errors or list errors)
3. Screenshot or description of `localhost:3000`
4. List of files created (can use `git show --stat HEAD`)
5. Any deviations from this plan and why
