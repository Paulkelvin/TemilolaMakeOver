import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/core";
import metadata from "libphonenumber-js/metadata.min.json";

// Most clients are in Nigeria, so numbers typed without a country code
// (e.g. 0801 234 5678) are read as Nigerian. Anything starting with + or 00
// is parsed as international, so diaspora clients can use their own number.
const DEFAULT_COUNTRY: CountryCode = "NG";

export type PhoneResult =
  | { ok: true; e164: string; display: string }
  | { ok: false; error: string };

const NG_ERROR = "Enter a valid Nigerian number, e.g. 0801 234 5678 or +234 801 234 5678";
const INTL_ERROR = "Enter a valid number including your country code";

// The bundled phone metadata is deliberately small and lets some over-long Nigerian
// numbers through, so Nigerian numbers also get a strict check on the digits after
// +234: a mobile is exactly 10 digits starting 7, 8 or 9 (070x, 080x, 081x, 090x, 091x);
// a landline is 8 or 9 digits starting 1 to 6.
const NG_MOBILE = /^[789]\d{9}$/;
const NG_LANDLINE = /^[1-6]\d{7,8}$/;

export function normalizePhone(raw: string): PhoneResult {
  const input = raw.trim().replace(/^00/, "+");
  if (!input) return { ok: false, error: "Please enter your phone number" };

  if (!/^\+?[\d\s\-().]+$/.test(input)) {
    return { ok: false, error: "Phone number can only contain digits, spaces and +" };
  }

  // Someone typing a +country code that is not +234 is told about country codes, not Nigeria.
  const clearlyForeign = /^\+\s*(?!234)/.test(input);
  const fail: PhoneResult = { ok: false, error: clearlyForeign ? INTL_ERROR : NG_ERROR };

  const parsed = parsePhoneNumberFromString(input, DEFAULT_COUNTRY, metadata);
  if (!parsed || !parsed.isValid()) return fail;

  if (parsed.countryCallingCode === "234") {
    const nsn = String(parsed.nationalNumber);
    if (!NG_MOBILE.test(nsn) && !NG_LANDLINE.test(nsn)) return { ok: false, error: NG_ERROR };
  }

  return { ok: true, e164: parsed.number, display: parsed.formatInternational() };
}

/** E.164 form when valid, otherwise the trimmed input unchanged. */
export function toE164(raw: string): string {
  const r = normalizePhone(raw);
  return r.ok ? r.e164 : raw.trim();
}
