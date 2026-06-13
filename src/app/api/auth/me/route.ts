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
