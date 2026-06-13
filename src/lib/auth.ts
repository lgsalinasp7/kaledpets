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
