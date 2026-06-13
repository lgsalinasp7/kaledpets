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
