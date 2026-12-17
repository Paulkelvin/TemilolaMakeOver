import { decryptField } from "@/lib/security/pii";
import { writeClient } from "@/sanity/write-client";
import { normalizePhone } from "@/lib/validations/phone";

export interface ExistingBooking {
  _id: string;
  status?: string;
}

/**
 * Finds a live booking for the same person, service and event date, so a
 * customer who comes back to retry their payment (or sends the form again after
 * a WhatsApp click) reuses their booking instead of creating a duplicate.
 * Phones are compared in E.164 form, because older bookings were saved raw.
 */
export async function findExistingBooking(
  phoneE164: string,
  service: string,
  eventDate: string
): Promise<ExistingBooking | null> {
  const candidates = await writeClient.fetch<{ _id: string; phone?: string; status?: string }[]>(
    `*[_type == "booking" && service == $service && eventDate == $eventDate && status != "cancelled"] | order(submittedAt desc){ _id, phone, status }`,
    { service, eventDate }
  );

  const matches = candidates.filter((c) => {
    const phone = decryptField(c.phone);
    if (!phone) return false;
    const n = normalizePhone(phone);
    return n.ok ? n.e164 === phoneE164 : phone.replace(/\s/g, "") === phoneE164;
  });

  // Prefer a paid booking so we never offer to charge twice, then the newest.
  return matches.find((m) => m.status === "paid") ?? matches[0] ?? null;
}
