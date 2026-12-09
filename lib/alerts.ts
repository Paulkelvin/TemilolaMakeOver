import { sendOwnerAlert } from "@/lib/email";

// Same trade-off as lib/rate-limit.ts: per-instance memory, resets on cold
// start. Good enough to stop one failing loop from flooding the inbox.
const lastSent = new Map<string, number>();
const THROTTLE_MS = 10 * 60_000;

/** Emails the owner about a failure on a key route. Throttled per key and never throws. */
export async function alertOwner(key: string, subject: string, detail: unknown): Promise<void> {
  const now = Date.now();
  if (now - (lastSent.get(key) ?? 0) < THROTTLE_MS) return;
  lastSent.set(key, now);
  const text = detail instanceof Error ? `${detail.message}\n${detail.stack ?? ""}` : String(detail);
  await sendOwnerAlert(subject, `${text}\n\nTime: ${new Date().toISOString()}`);
}
