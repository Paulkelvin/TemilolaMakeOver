import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./session";

/**
 * Second line of defence for /api/command-center/* routes. proxy.ts already
 * gates these paths, but a route should never rely on that alone: if the proxy
 * is ever skipped (framework bug, matcher change) the route still refuses.
 * Returns a response to send back when the caller is NOT logged in, else null.
 */
export async function requireCcSession(): Promise<NextResponse | null> {
  const configured = Boolean(
    process.env.COMMAND_CENTER_PASSWORD || process.env.COMMAND_CENTER_STAFF_PASSWORD
  );
  if (!configured) {
    // Fail closed in production; stay usable on a developer machine.
    return process.env.NODE_ENV === "production"
      ? NextResponse.json({ error: "Command Center is not configured" }, { status: 503 })
      : null;
  }
  const store = await cookies();
  const role = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  return role ? null : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
