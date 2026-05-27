# Plan 05 — Middleware Multi-tenant
> Project: KaledPets | Agent: Dev | Sprint: 0
> Requires: Plan 04 (auth JWT done)
> Working directory: C:\KaledPets
> Last updated: 2026-05-27

## Goal
Create `src/middleware.ts` that: (1) extracts the tenant slug from the subdomain, (2) injects it as `x-tenant-slug` header, and (3) protects all non-public routes by checking the session cookie.

## Context
- In development: `demo.localhost:3000` → slug = `demo`
- In production: `clinica.kaledpets.com` → slug = `clinica`
- `kaledpets.com` (no subdomain) → root domain, redirect to marketing or login
- Public routes: `/`, `/login`, `/api/auth/*`
- Protected routes: everything else (redirect to `/login` if no session)
- The middleware runs on Edge Runtime — no Node.js APIs, no Prisma (use jose only)

---

## Step 1: Create `src/middleware.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { verifySession, COOKIE_NAME } from "@/lib/auth";

// Routes that do NOT require authentication
const PUBLIC_PATHS = [
  "/",
  "/login",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/me",
  "/_next",
  "/favicon.ico",
];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );
}

function extractTenantSlug(host: string): string | null {
  // Remove port if present
  const hostname = host.split(":")[0] ?? host;

  // Production: clinica.kaledpets.com → "clinica"
  if (hostname.endsWith(".kaledpets.com")) {
    const slug = hostname.replace(".kaledpets.com", "");
    return slug || null;
  }

  // Development: demo.localhost → "demo"
  if (hostname.endsWith(".localhost")) {
    const slug = hostname.replace(".localhost", "");
    return slug || null;
  }

  // Root domain (no subdomain) — kaledpets.com or localhost
  return null;
}

export async function middleware(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;
  const host = req.headers.get("host") ?? "";

  // Extract tenant slug from subdomain
  const tenantSlug = extractTenantSlug(host);

  // Clone the request headers to add tenant info
  const requestHeaders = new Headers(req.headers);

  if (tenantSlug) {
    requestHeaders.set("x-tenant-slug", tenantSlug);
  }

  // If no subdomain (root domain), redirect to login or landing
  if (!tenantSlug && !isPublicPath(pathname)) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Public paths: pass through (no auth check)
  if (isPublicPath(pathname)) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  // Protected paths: verify session cookie
  const token = req.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const session = await verifySession(token);

  if (!session) {
    // Invalid/expired token — clear cookie and redirect
    const loginUrl = new URL("/login", req.url);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(COOKIE_NAME);
    return response;
  }

  // Valid session — inject session info into headers for use in Server Components
  requestHeaders.set("x-user-id", session.userId);
  requestHeaders.set("x-user-role", session.role);
  requestHeaders.set("x-tenant-id", session.tenantId);

  if (!tenantSlug) {
    requestHeaders.set("x-tenant-slug", session.tenantSlug);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public folder files (images, fonts, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

---

## Step 2: Update `src/lib/auth.ts` — verify it exports `COOKIE_NAME` and `verifySession`

Open `src/lib/auth.ts` and confirm these are exported:
- `export const COOKIE_NAME = "kaledpets-session"`
- `export async function verifySession(...)`

If they are, no changes needed. The middleware imports them directly (no Prisma, no heavy deps — runs on Edge).

---

## Step 3: Create login page placeholder `src/app/(auth)/login/page.tsx`

The middleware redirects unauthenticated users to `/login`. Create it now so the redirect doesn't 404:

Create directory structure: `src/app/(auth)/login/`

```typescript
export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-card p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold">KaledPets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Inicia sesión en tu cuenta
          </p>
        </div>
        {/* LoginForm component is added in Plan 07 */}
        <p className="text-center text-sm text-muted-foreground">
          Formulario de login — Plan 07
        </p>
      </div>
    </main>
  );
}
```

---

## Step 4: Create protected tenant layout placeholder `src/app/(tenant)/layout.tsx`

```typescript
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return <>{children}</>;
}
```

---

## Step 5: Create dashboard placeholder `src/app/(tenant)/dashboard/page.tsx`

```typescript
import { getSession } from "@/lib/session";

export default async function DashboardPage() {
  const session = await getSession();

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Bienvenido, {session?.name}
      </p>
      <p className="text-sm text-muted-foreground">
        Tenant: {session?.tenantSlug} | Rol: {session?.role}
      </p>
    </main>
  );
}
```

---

## Step 6: Verify development setup (hosts file)

For `demo.localhost:3000` to work in the browser, the system hosts file must have:

```
127.0.0.1 demo.localhost
```

**Check on Windows** (run as Administrator in PowerShell):

```powershell
Get-Content C:\Windows\System32\drivers\etc\hosts | Select-String "demo.localhost"
```

If the line is missing, add it:

```powershell
# Run PowerShell as Administrator
Add-Content C:\Windows\System32\drivers\etc\hosts "`n127.0.0.1 demo.localhost"
```

---

## Step 7: Run build verification

```powershell
npm run build
npm run type-check
```

Both must pass. Common middleware errors:
- `Cannot import Prisma in Edge runtime` → check middleware.ts does NOT import from `@/lib/prisma`
- `cookies() not available in Edge` → middleware uses `req.cookies`, not `next/headers`

---

## Step 8: Test middleware behavior

Start dev server:
```powershell
npm run dev
```

Test cases:
1. `http://localhost:3000/` → should load (public path)
2. `http://localhost:3000/login` → should load login page
3. `http://localhost:3000/dashboard` → should redirect to `/login` (no session)
4. `http://demo.localhost:3000/dashboard` → should redirect to `/login` (no session, with x-tenant-slug=demo)

---

## Step 9: Commit

```powershell
git add src/middleware.ts src/app/"(auth)"/ src/app/"(tenant)"/
git commit -m "feat: middleware multi-tenant + route groups

Middleware: extrae slug de subdominio, inyecta x-tenant-slug header
Auth: protege rutas privadas, redirige a /login sin sesion
Route groups: (auth) para login, (tenant) para app protegida

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Files Created/Modified Summary

| File | Action |
|---|---|
| `src/middleware.ts` | Created |
| `src/app/(auth)/login/page.tsx` | Created (placeholder) |
| `src/app/(tenant)/layout.tsx` | Created |
| `src/app/(tenant)/dashboard/page.tsx` | Created (placeholder) |

---

## Verification Checklist

- [ ] `npm run build` → 0 errors
- [ ] `npm run type-check` → 0 errors
- [ ] `localhost:3000/` → loads (public)
- [ ] `localhost:3000/login` → loads login placeholder
- [ ] `localhost:3000/dashboard` → redirects to `/login`
- [ ] Middleware does NOT import Prisma (grep: `grep -r "from.*prisma" src/middleware.ts`)
- [ ] `demo.localhost` in hosts file
- [ ] `demo.localhost:3000/dashboard` → redirects to `/login`

---

## Report to PO

1. `npm run build` result
2. Manual test results (4 URLs above)
3. Hosts file entry confirmed (yes/no)
4. Any edge cases encountered
