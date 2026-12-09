import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/core";
import metadata from "libphonenumber-js/metadata.min.json";

// Most clients are in Nigeria, so numbers typed without a country code
// (e.g. 0801 234 5678) are read as Nigerian. Anything starting with + or 00
// is parsed as international, so diaspora clients can use their own number.
const DEFAULT_COUNTRY: CountryCode = "NG";

export type PhoneResult =
  | { ok: true; e164: string; display: string }
  | { ok: false; error: string };

export function normalizePhone(raw: string): PhoneResult {
  const input = raw.trim().replace(/^00/, "+");
  if (!input) return { ok: false, error: "Please enter your phone number" };

  if (!/^\+?[\d\s\-().]+$/.test(input)) {
    return { ok: false, error: "Phone number can only contain digits, spaces and +" };
  }

  const parsed = parsePhoneNumberFromString(input, DEFAULT_COUNTRY, metadata);
  if (!parsed || !parsed.isValid()) {
    return {
      ok: false,
      error: "Enter a valid number, e.g. 0801 234 5678 or +44 7700 900123",
    };
  }

  return { ok: true, e164: parsed.number, display: parsed.formatInternational() };
}

/** E.164 form when valid, otherwise the trimmed input unchanged. */
export function toE164(raw: string): string {
  const r = normalizePhone(raw);
  return r.ok ? r.e164 : raw.trim();
}
