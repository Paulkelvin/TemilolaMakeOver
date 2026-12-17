import { decryptField } from "@/lib/security/pii";
import { writeClient } from "@/sanity/write-client";

type CustomField = { variable_name: string; value: string };

export interface PaystackPayment {
  reference: string;
  /** Amount in naira (not kobo). */
  amount: number;
  paidAt?: string | null;
  metadata?: { sanity_booking_id?: string | null; custom_fields?: CustomField[] } | null;
}

export interface RecordResult {
  /** True only the first time this reference is written to a booking. */
  recorded: boolean;
  bookingId: string | null;
  paymentType: "deposit" | "full";
}

function field(metadata: PaystackPayment["metadata"], name: string): string | undefined {
  const fields = Array.isArray(metadata?.custom_fields) ? metadata.custom_fields : [];
  return fields.find((f) => f.variable_name === name)?.value;
}

/**
 * Writes a confirmed Paystack payment onto its booking. Safe to call many times
 * for the same reference (the webhook, Paystack's webhook retries and the
 * /payment/verify page all call it): only the first call changes anything.
 * Throws if Sanity can't be reached, so callers can ask Paystack to retry.
 */
export async function recordPayment(p: PaystackPayment): Promise<RecordResult> {
  const paymentType = field(p.metadata, "payment_type") === "Full payment" ? "full" : "deposit";

  // Already recorded under this reference -> nothing to do.
  const existing = await writeClient.fetch<{ _id: string } | null>(
    `*[_type == "booking" && paystackReference == $ref][0]{ _id }`,
    { ref: p.reference }
  );
  if (existing) return { recorded: false, bookingId: existing._id, paymentType };

  let bookingId = p.metadata?.sanity_booking_id ?? null;

  // Fallback when the booking id didn't travel with the payment: the newest
  // unpaid booking with the same client, service and event date.
  if (!bookingId) {
    const name = field(p.metadata, "client_name")?.trim().toLowerCase();
    const service = field(p.metadata, "service");
    const eventDate = field(p.metadata, "event_date");
    if (name && service && eventDate) {
      const candidates = await writeClient.fetch<{ _id: string; clientName?: string }[]>(
        `*[_type == "booking" && status == "pending" && service == $service && eventDate == $eventDate] | order(submittedAt desc){ _id, clientName }`,
        { service, eventDate }
      );
      bookingId = candidates.find((c) => decryptField(c.clientName).trim().toLowerCase() === name)?._id ?? null;
    }
  }

  if (!bookingId) return { recorded: false, bookingId: null, paymentType };

  await writeClient
    .patch(bookingId)
    .set({
      status: "paid",
      paidAt: p.paidAt ?? new Date().toISOString(),
      amountPaid: p.amount,
      paystackReference: p.reference,
      paymentType,
    })
    .commit();

  return { recorded: true, bookingId, paymentType };
}
