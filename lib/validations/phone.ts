import { AsYouType, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/core";
// "max" metadata knows each country's real number patterns (mobile, landline and so on), so
// a number is only accepted if it genuinely could exist in its country. About 20 KB larger
// than the "min" set, and only the booking page loads it.
import metadata from "libphonenumber-js/metadata.max.json";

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

const MAX_E164_DIGITS = 15;

/**
 * Cleans and formats what the visitor types, as they type it:
 *  - keeps only digits and a leading +; "00" at the start becomes +
 *  - drops the stray 0 people type after +234 (+234 0816... becomes +234 816...)
 *  - formats with spaces for the country ("0816 982 6503", "+234 816 982 6503")
 *  - stops accepting digits once the number is as long as it can be
 *    (10 digits after 234 for Nigeria, 15 digits in total for anywhere else)
 */
export function formatPhoneInput(raw: string): string {
  let v = raw.replace(/[^\d+]/g, "");
  v = v.replace(/(?!^)\+/g, ""); // a + only counts at the start
  if (v.startsWith("00")) v = "+" + v.slice(2);
  // Typed the country code without the +? A Nigerian national number never
  // starts with 2 (mobiles start 0/7/8/9), so a leading 234 is the country code.
  if (/^234\d*/.test(v) && v.length >= 3) v = "+" + v;
  v = v.replace(/^\+?234\s*0+/, "+234");
  if (!v) return "";

  for (let i = 0; i < 20; i++) {
    const ayt = new AsYouType(DEFAULT_COUNTRY, metadata);
    const out = ayt.input(v);
    const num = ayt.getNumber();
    const digits = v.replace(/\D/g, "");
    const tooLongNg = num?.countryCallingCode === "234" && String(num.nationalNumber).length > 10;
    const tooLongAny = v.startsWith("+") && digits.length > MAX_E164_DIGITS;
    if (!tooLongNg && !tooLongAny) return out;
    v = v.slice(0, -1);
  }
  return v;
}

export type PhoneProgress =
  | { state: "empty" }
  | { state: "valid"; display: string }
  | { state: "incomplete"; message: string }
  | { state: "invalid"; message: string };

/** Live feedback while typing: how far along the number is. */
export function phoneProgress(raw: string): PhoneProgress {
  const text = (raw ?? "").trim();
  if (!text) return { state: "empty" };
  const r = normalizePhone(text);
  if (r.ok) return { state: "valid", display: r.display };

  let v = text.replace(/[^\d+]/g, "");
  if (v.startsWith("00")) v = "+" + v.slice(2);
  if (/^234\d*/.test(v)) v = "+" + v;
  const isNg = !v.startsWith("+") || /^\+234/.test(v);
  if (isNg) {
    const national = v.replace(/^\+?234/, "").replace(/^0+/, "");
    const total = 10;
    if (national.length < total) {
      const left = total - national.length;
      return {
        state: "incomplete",
        message: `Keep going: ${left} more digit${left === 1 ? "" : "s"} needed`,
      };
    }
    return { state: "invalid", message: r.error };
  }
  const digits = v.replace(/\D/g, "");
  if (digits.length < 8) return { state: "incomplete", message: "Keep going, the number looks incomplete" };
  return { state: "invalid", message: r.error };
}
