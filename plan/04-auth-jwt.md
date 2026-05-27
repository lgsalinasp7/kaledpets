# Plan 04 — Auth JWT + httpOnly Cookies
> Project: KaledPets | Agent: Dev | Sprint: 0
> Requires: Plan 02 (Prisma schema + Neon DB connected)
> Working directory: C:\KaledPets
> Last updated: 2026-05-27

## Goal
Implement the authentication system: JWT signed with `jose`, stored in an httpOnly cookie. Create login/logout/me API routes and the `withTenantAuth` / `withPlatformAdmin` middleware wrappers used by all API routes.

## Context
- Uses `jose` (not `jsonwebtoken`) — edge-compatible, works in Next.js middleware
- Cookie name: `kaledpets-session`
- Session expires: 7 days
- JWT payload contains: userId, email, name, role, tenantId, tenantSlug
- No OAuth — email/password only for MVP
- `bcryptjs` for password hashing (sync-only, no native addon needed on Windows)

## Auth flow
1. `POST /api/auth/login` — validate credentials, sign JWT, set cookie
2. `POST /api/auth/logout` — clear cookie
3. `GET /api/auth/me` — read session from cookie, return user info

---

## Step 1: Create `src/lib/auth.ts`

```typescript
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import type { SessionPayload } from "@/types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "fallback-secret-never-use-in-production-123456"
);

const COOKIE_NAME = "kaledpets-session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export { COOKIE_NAME };

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(JWT_SECRET);
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export function getCookieOptions(isLogout = false) {
  return {
    name: COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: isLogout ? 0 : SESSION_DURATION_SECONDS,
  };
}
```

---

## Step 2: Create `src/lib/session.ts`

```typescript
import "server-only";
import { cookies } from "next/headers";
import { verifySession, COOKIE_NAME } from "./auth";
import type { SessionPayload } from "@/types";

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}
```

---

## Step 3: Create auth API wrappers in `src/lib/api-auth.ts`

These wrappers are used by all API routes instead of reading the session manually.

```typescript
import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySession, COOKIE_NAME } from "./auth";
import type { SessionPayload, Role } from "@/types";

type RouteHandler<C = unknown> = (
  req: NextRequest,
  context: C,
  session: SessionPayload
) => Promise<NextResponse>;

function unauthorized(): NextResponse {
  return NextResponse.json(
    { success: false, error: "No autorizado" },
    { status: 401 }
  );
}

function forbidden(): NextResponse {
  return NextResponse.json(
    { success: false, error: "Sin permisos" },
    { status: 403 }
  );
}

async function getSessionFromRequest(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export function withTenantAuth<C = unknown>(
  handler: RouteHandler<C>
): (req: NextRequest, context: C) => Promise<NextResponse> {
  return async (req: NextRequest, context: C) => {
    const session = await getSessionFromRequest();
    if (!session) return unauthorized();

    const tenantSlug = req.headers.get("x-tenant-slug");
    if (tenantSlug && session.tenantSlug !== tenantSlug) {
      return forbidden();
    }

    return handler(req, context, session);
  };
}

export function withTenantAuthAndCSRF<C = unknown>(
  handler: RouteHandler<C>
): (req: NextRequest, context: C) => Promise<NextResponse> {
  return async (req: NextRequest, context: C) => {
    const session = await getSessionFromRequest();
    if (!session) return unauthorized();

    const tenantSlug = req.headers.get("x-tenant-slug");
    if (tenantSlug && session.tenantSlug !== tenantSlug) {
      return forbidden();
    }

    // Basic CSRF: verify Content-Type is application/json
    const contentType = req.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { success: false, error: "Content-Type requerido: application/json" },
        { status: 415 }
      );
    }

    return handler(req, context, session);
  };
}

export function withPlatformAdmin<C = unknown>(
  handler: RouteHandler<C>
): (req: NextRequest, context: C) => Promise<NextResponse> {
  return async (req: NextRequest, context: C) => {
    const session = await getSessionFromRequest();
    if (!session) return unauthorized();
    if (session.role !== "SUPER_ADMIN") return forbidden();
    return handler(req, context, session);
  };
}

export function withRole<C = unknown>(
  roles: Role[],
  handler: RouteHandler<C>
): (req: NextRequest, context: C) => Promise<NextResponse> {
  return async (req: NextRequest, context: C) => {
    const session = await getSessionFromRequest();
    if (!session) return unauthorized();
    if (!roles.includes(session.role)) return forbidden();
    return handler(req, context, session);
  };
}
```

---

## Step 4: Create `src/app/api/auth/login/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { signSession, getCookieOptions } from "@/lib/auth";
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  tenantSlug: z.string().min(1),
});

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ROUTE = "/api/auth/login";
  const start = Date.now();
  logApiStart(ROUTE, "POST");

  try {
    const body = await req.json() as unknown;
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Datos inválidos" },
        { status: 400 }
      );
    }

    const { email, password, tenantSlug } = parsed.data;

    // Find user + their membership for this tenant
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        memberships: {
          where: {
            tenant: { slug: tenantSlug },
            active: true,
          },
          include: { tenant: true },
        },
      },
    });

    if (!user || !user.active) {
      return NextResponse.json(
        { success: false, error: "Credenciales inválidas" },
        { status: 401 }
      );
    }

    // Check SUPER_ADMIN (no tenant required)
    const isSuperAdmin = user.memberships.some(
      (m) => m.role === "SUPER_ADMIN"
    );

    const membership = isSuperAdmin
      ? user.memberships[0]
      : user.memberships.find((m) => m.tenant.slug === tenantSlug);

    if (!membership && !isSuperAdmin) {
      return NextResponse.json(
        { success: false, error: "Sin acceso a este tenant" },
        { status: 403 }
      );
    }

    const validPassword = await compare(password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        { success: false, error: "Credenciales inválidas" },
        { status: 401 }
      );
    }

    const token = await signSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: (membership?.role ?? "ADMIN") as import("@/types").Role,
      tenantId: membership?.tenantId ?? "",
      tenantSlug: membership?.tenant.slug ?? tenantSlug,
    });

    const cookieOptions = getCookieOptions();
    const response = NextResponse.json({
      success: true,
      data: {
        name: user.name,
        email: user.email,
        role: membership?.role,
        tenantSlug: membership?.tenant.slug,
      },
    });

    response.cookies.set(cookieOptions);

    logApiSuccess(ROUTE, "POST", Date.now() - start);
    return response;
  } catch (error) {
    logApiError(ROUTE, "POST", error);
    return NextResponse.json(
      { success: false, error: "Error interno" },
      { status: 500 }
    );
  }
}
```

---

## Step 5: Create `src/app/api/auth/logout/route.ts`

```typescript
import { NextResponse } from "next/server";
import { getCookieOptions } from "@/lib/auth";
import { logApiStart, logApiSuccess } from "@/lib/api-logger";

export async function POST(): Promise<NextResponse> {
  const ROUTE = "/api/auth/logout";
  logApiStart(ROUTE, "POST");

  const cookieOptions = getCookieOptions(true); // isLogout = true
  const response = NextResponse.json({ success: true });
  response.cookies.set({ ...cookieOptions, value: "" });

  logApiSuccess(ROUTE, "POST", 0);
  return response;
}
```

---

## Step 6: Create `src/app/api/auth/me/route.ts`

```typescript
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";

export async function GET(): Promise<NextResponse> {
  const ROUTE = "/api/auth/me";
  const start = Date.now();
  logApiStart(ROUTE, "GET");

  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, error: "No autenticado" },
        { status: 401 }
      );
    }

    logApiSuccess(ROUTE, "GET", Date.now() - start);
    return NextResponse.json({
      success: true,
      data: {
        userId: session.userId,
        email: session.email,
        name: session.name,
        role: session.role,
        tenantId: session.tenantId,
        tenantSlug: session.tenantSlug,
      },
    });
  } catch (error) {
    logApiError(ROUTE, "GET", error);
    return NextResponse.json(
      { success: false, error: "Error interno" },
      { status: 500 }
    );
  }
}
```

---

## Step 7: Update `src/types/index.ts`

Make sure `SessionPayload` is exported (Plan 01 should have already added it). Verify the file contains:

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

## Step 8: Run build verification

```powershell
npm run build
npm run type-check
```

Both must pass with 0 errors.

**Common errors and fixes:**
- `cookies() should be awaited` → make sure `const cookieStore = await cookies()` is used
- `z.email is not a function` → verify zod is v4 (`npm list zod`)
- `jose not found` → run `npm install jose`

---

## Step 9: Manual test (optional but recommended)

After running `npm run dev`, test with curl or a REST client:

```bash
# Login (should return 401 — no users exist yet, that's Plan 06)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test","tenantSlug":"demo"}'
# Expected: {"success":false,"error":"Credenciales inválidas"}

# Me (should return 401 — no session)
curl http://localhost:3000/api/auth/me
# Expected: {"success":false,"error":"No autenticado"}

# Logout
curl -X POST http://localhost:3000/api/auth/logout
# Expected: {"success":true}
```

---

## Step 10: Commit

```powershell
git add src/lib/auth.ts src/lib/session.ts src/lib/api-auth.ts src/app/api/auth/
git commit -m "feat: auth JWT con httpOnly cookies

Lib: auth.ts (sign/verify JWT), session.ts (leer cookie server-side)
Wrappers: withTenantAuth, withTenantAuthAndCSRF, withPlatformAdmin, withRole
Routes: POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

---

## Files Created/Modified Summary

| File | Action |
|---|---|
| `src/lib/auth.ts` | Created |
| `src/lib/session.ts` | Created |
| `src/lib/api-auth.ts` | Created |
| `src/app/api/auth/login/route.ts` | Created |
| `src/app/api/auth/logout/route.ts` | Created |
| `src/app/api/auth/me/route.ts` | Created |
| `src/types/index.ts` | Verified (no change if Plan 01 ran correctly) |

---

## Verification Checklist

- [ ] `npm run build` → 0 errors
- [ ] `npm run type-check` → 0 errors
- [ ] `GET /api/auth/me` → 401 (no session)
- [ ] `POST /api/auth/logout` → 200 `{"success":true}`
- [ ] `POST /api/auth/login` with wrong creds → 401
- [ ] No `any` in auth files
- [ ] `cookies()` is always awaited
- [ ] `signSession` and `verifySession` use `jose`, not `jsonwebtoken`

---

## Report to PO

1. `npm run build` result
2. `npm run type-check` result
3. Manual curl test results (3 endpoints)
4. Any deviations from this plan
