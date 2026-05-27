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
