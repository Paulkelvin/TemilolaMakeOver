import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "crypto";

/**
 * Field-level encryption for personal details stored in Sanity.
 *
 * The Sanity dataset is readable without logging in (private datasets are a paid
 * feature), so names, phone numbers, emails and messages are encrypted before they are
 * written. Everything that reads them on the server calls decryptField(), which also
 * passes plain (older, unencrypted) values straight through, so old and new records
 * work side by side while data is being converted.
 *
 * Format: "enc:v1:" + base64url(iv(12) | authTag(16) | ciphertext), AES-256-GCM.
 * Key: PII_ENCRYPTION_KEY, 32 random bytes, base64 encoded. Never commit or log it.
 */
const PREFIX = "enc:v1:";

function key(): Buffer | null {
  const raw = process.env.PII_ENCRYPTION_KEY;
  if (!raw) return null;
  const buf = Buffer.from(raw, "base64");
  return buf.length === 32 ? buf : null;
}

export function isEncrypted(value: unknown): value is string {
  return typeof value === "string" && value.startsWith(PREFIX);
}

/** Encrypts a value for storage. Empty values and a missing key are passed through unchanged. */
export function encryptField(value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  if (isEncrypted(value)) return value;
  const k = key();
  if (!k) {
    // Never lose a booking because of a missing setting: store it plainly and shout.
    console.error("[PII] PII_ENCRYPTION_KEY is missing or invalid; a value was stored unencrypted");
    return value;
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", k, iv);
  const enc = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), enc]).toString("base64url");
}

/** Decrypts a stored value. Plain values pass through; unreadable ones come back as "". */
export function decryptField(value: string | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (!isEncrypted(value)) return value;
  const k = key();
  if (!k) return "";
  try {
    const buf = Buffer.from(value.slice(PREFIX.length), "base64url");
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const data = buf.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", k, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return "";
  }
}

/** Stable keyed hash (for ids that must not reveal the value, e.g. one subscriber per email). */
export function blindIndex(value: string): string {
  const k = key();
  const h = k
    ? createHmac("sha256", k).update(`idx:${value}`).digest("hex")
    : createHmac("sha256", "no-key").update(`idx:${value}`).digest("hex");
  return h.slice(0, 32);
}
