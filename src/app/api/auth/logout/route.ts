import { NextResponse } from "next/server";
import { getCookieOptions } from "@/lib/auth";
import { logApiStart, logApiSuccess } from "@/lib/api-logger";

export async function POST(): Promise<NextResponse> {
  const ROUTE = "/api/auth/logout";
  logApiStart(ROUTE, "POST");

  const cookieOptions = getCookieOptions(true);
  const response = NextResponse.json({ success: true });
  response.cookies.set({ ...cookieOptions, value: "" });

  logApiSuccess(ROUTE, "POST", 0);
  return response;
}
