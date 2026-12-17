import { decryptField } from "@/lib/security/pii";
import { client } from "@/sanity/client";
import { normalizePhone } from "@/lib/validations/phone";

export interface Contact {
  name: string;
  email: string;
  phone: string;
  /** The number to use on WhatsApp, or "" when the client did not confirm one. */
  whatsapp: string;
  sources: ("Booking" | "Newsletter")[];
  bookings: number;
  paidTotal: number;
  lastBooking: string; // "Service, 2026-12-10" or ""
  firstSeen: string; // ISO date
  unsubscribed: boolean;
}

interface RawBooking {
  clientName?: string;
  phone?: string;
  email?: string;
  phoneIsWhatsApp?: boolean;
  whatsappNumber?: string;
  service?: string;
  eventDate?: string;
  status?: string;
  amountPaid?: number;
  submittedAt?: string;
}

interface RawSubscriber {
  email?: string;
  subscribedAt?: string;
  unsubscribed?: boolean;
}

const phoneKey = (p?: string) => {
  if (!p) return "";
  const n = normalizePhone(p);
  return n.ok ? n.e164 : p.replace(/\s/g, "");
};

/**
 * Everyone we hold contact details for, one row per person. A person who booked
 * twice, or booked and also joined the newsletter, is merged into one row when
 * they share an email address or a phone number.
 */
export async function getContacts(): Promise<Contact[]> {
  const [rawBookings, rawSubscribers] = await Promise.all([
    client.fetch<RawBooking[]>(
      `*[_type == "booking" && status != "cancelled"] | order(submittedAt asc){ clientName, phone, email, phoneIsWhatsApp, whatsappNumber, service, eventDate, status, amountPaid, submittedAt }`
    ),
    client.fetch<RawSubscriber[]>(`*[_type == "subscriber"] | order(subscribedAt asc){ email, subscribedAt, unsubscribed }`),
  ]);
  // Personal details are stored encrypted; open them here, on the server only.
  const bookings = rawBookings.map((b) => ({
    ...b,
    clientName: decryptField(b.clientName),
    phone: decryptField(b.phone),
    email: decryptField(b.email),
    whatsappNumber: decryptField(b.whatsappNumber),
  }));
  const subscribers = rawSubscribers.map((s) => ({ ...s, email: decryptField(s.email) }));

  // Union-find over the identifiers (email or phone) each record carries.
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let r = k;
    while (parent.get(r) !== r) r = parent.get(r)!;
    parent.set(k, r);
    return r;
  };
  const union = (a: string, b: string) => {
    if (!parent.has(a)) parent.set(a, a);
    if (!parent.has(b)) parent.set(b, b);
    parent.set(find(a), find(b));
  };

  type Rec = { keys: string[]; b?: RawBooking; s?: RawSubscriber };
  const recs: Rec[] = [];
  for (const b of bookings) {
    const keys = [b.email ? `e:${b.email.trim().toLowerCase()}` : "", b.phone ? `p:${phoneKey(b.phone)}` : ""].filter(Boolean);
    if (keys.length) recs.push({ keys, b });
  }
  for (const s of subscribers) {
    if (s.email) recs.push({ keys: [`e:${s.email.trim().toLowerCase()}`], s });
  }
  for (const r of recs) {
    r.keys.forEach((k) => parent.has(k) || parent.set(k, k));
    for (let i = 1; i < r.keys.length; i++) union(r.keys[0], r.keys[i]);
  }

  const groups = new Map<string, Rec[]>();
  for (const r of recs) {
    const root = find(r.keys[0]);
    groups.set(root, [...(groups.get(root) ?? []), r]);
  }

  const contacts: Contact[] = [];
  for (const group of groups.values()) {
    const bs = group.filter((g) => g.b).map((g) => g.b!);
    const ss = group.filter((g) => g.s).map((g) => g.s!);
    const latest = bs[bs.length - 1];
    const email = (latest?.email || ss[0]?.email || bs.find((b) => b.email)?.email || "").trim().toLowerCase();
    const phone = latest?.phone ? phoneKey(latest.phone) : "";
    const whatsapp = latest
      ? latest.whatsappNumber
        ? phoneKey(latest.whatsappNumber)
        : latest.phoneIsWhatsApp === true
          ? phone
          : ""
      : "";
    const dates = [...bs.map((b) => b.submittedAt), ...ss.map((s) => s.subscribedAt)].filter(Boolean).sort() as string[];
    contacts.push({
      name: latest?.clientName?.trim() || "",
      email,
      phone,
      whatsapp,
      sources: [...(bs.length ? (["Booking"] as const) : []), ...(ss.length ? (["Newsletter"] as const) : [])],
      bookings: bs.length,
      paidTotal: bs.filter((b) => b.status === "paid").reduce((t, b) => t + (b.amountPaid ?? 0), 0),
      lastBooking: latest ? [latest.service, latest.eventDate].filter(Boolean).join(", ") : "",
      firstSeen: dates[0] ?? "",
      unsubscribed: ss.some((s) => s.unsubscribed),
    });
  }

  return contacts.sort((a, b) => (b.firstSeen || "").localeCompare(a.firstSeen || ""));
}

/** One CSV cell. Quotes values that need it and defuses spreadsheet formulas. */
function cell(v: string | number | boolean): string {
  let s = String(v);
  // '=' and '@' start formulas, and so does '+'/'-' unless it is just a phone number like +234 801 2345678
  if (/^[=@\t\r]/.test(s) || /^[+-](?![\d\s]+$)/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function contactsToCsv(contacts: Contact[]): string {
  const header = ["Name", "Email", "Phone", "WhatsApp", "Source", "Bookings", "Paid total (NGN)", "Last booking", "First seen", "Unsubscribed"];
  const rows = contacts.map((c) => [
    c.name,
    c.email,
    c.phone,
    c.whatsapp,
    c.sources.join(" + "),
    c.bookings,
    c.paidTotal,
    c.lastBooking,
    c.firstSeen ? c.firstSeen.slice(0, 10) : "",
    c.unsubscribed ? "yes" : "",
  ]);
  // BOM so Excel opens the file as UTF-8
  return "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
