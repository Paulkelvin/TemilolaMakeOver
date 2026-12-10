import { writeClient } from "@/sanity/write-client";
import { getServices, getSiteSettings } from "@/sanity/fetch";
import { FLAT_TRAVEL_FEE } from "@/data/travel-fee";

export interface ExpectedAmounts {
  total: number;
  deposit: number;
}

export type AmountLookup =
  | { ok: true; amounts: ExpectedAmounts; alreadyPaid: boolean }
  | { ok: false; reason: "no_booking" | "no_price" | "quote_only" };

/**
 * What the client owes for a booking, worked out on the server from the
 * service price, flat travel fee and extra-face discount held in Sanity, so a
 * payment amount sent from the browser can be checked rather than trusted.
 * Mirrors the maths in components/forms/BookingForm.tsx.
 */
export async function getExpectedAmounts(bookingId: string): Promise<AmountLookup> {
  const booking = await writeClient.fetch<{
    service?: string;
    numberOfFaces?: number;
    status?: string;
  } | null>(`*[_id == $id && _type == "booking"][0]{ service, numberOfFaces, status }`, {
    id: bookingId,
  });
  if (!booking?.service) return { ok: false, reason: "no_booking" };

  const [services, settings] = await Promise.all([getServices(), getSiteSettings()]);

  const service = services.find((s) => s.name === booking.service);
  if (!service?.priceFrom) return { ok: false, reason: "no_price" };

  const discount = (settings.extraFaceDiscountPercent ?? 20) / 100;
  const perExtraFace = Math.round(service.priceFrom * (1 - discount));
  const faces = Math.max(1, booking.numberOfFaces ?? 1);
  const total = service.priceFrom + (faces - 1) * perExtraFace + FLAT_TRAVEL_FEE;

  return {
    ok: true,
    amounts: { total, deposit: Math.round(total * 0.5) },
    alreadyPaid: booking.status === "paid",
  };
}
