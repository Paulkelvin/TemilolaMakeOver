import { headers } from "next/headers";
import type { CCRole } from "./roles";

export async function getCurrentRole(): Promise<CCRole> {
  const h = await headers();
  const role = h.get("x-cc-role");
  // Least privilege: only the proxy (after verifying the session) may grant "owner".
  return role === "owner" ? "owner" : "staff";
}
