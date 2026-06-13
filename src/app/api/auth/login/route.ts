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

    const isSuperAdmin = user.memberships.some((m) => m.role === "SUPER_ADMIN");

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

    response.cookies.set({ ...cookieOptions, value: token });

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
