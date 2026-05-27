import "server-only";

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
  });

  if (entry.level === "error") {
    console.error(output);
    return;
  }

  console.log(output);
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
