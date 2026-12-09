import { writeClient } from "@/sanity/write-client";
import { getServices, getTravelZones, getSiteSettings } from "@/sanity/fetch";
import { travelZones as defaultTravelZones } from "@/data/travel-zones";

export interface ExpectedAmounts {
  total: number;
  deposit: number;
}

export type AmountLookup =
  | { ok: true; amounts: ExpectedAmounts; alreadyPaid: boolean }
  | { ok: false; reason: "no_booking" | "no_price" | "quote_only" };

/**
 * What the client owes for a booking, worked out on the server from the
 * service price, travel-zone fee and extra-face discount held in Sanity, so a
 * payment amount sent from the browser can be checked rather than trusted.
 * Mirrors the maths in components/forms/BookingForm.tsx.
 */
export async function getExpectedAmounts(bookingId: string): Promise<AmountLookup> {
  const booking = await writeClient.fetch<{
    service?: string;
    travelZone?: string;
    numberOfFaces?: number;
    status?: string;
  } | null>(`*[_id == $id && _type == "booking"][0]{ service, travelZone, numberOfFaces, status }`, {
    id: bookingId,
  });
  if (!booking?.service || !booking.travelZone) return { ok: false, reason: "no_booking" };

  const [services, sanityZones, settings] = await Promise.all([
    getServices(),
    getTravelZones(),
    getSiteSettings(),
  ]);

  const service = services.find((s) => s.name === booking.service);
  if (!service?.priceFrom) return { ok: false, reason: "no_price" };

  const zones = sanityZones.length ? sanityZones : defaultTravelZones;
  const zone = zones.find((z) => z.id === booking.travelZone);
  if (!zone || zone.fee === -1) return { ok: false, reason: "quote_only" };

  const discount = (settings.extraFaceDiscountPercent ?? 20) / 100;
  const perExtraFace = Math.round(service.priceFrom * (1 - discount));
  const faces = Math.max(1, booking.numberOfFaces ?? 1);
  const total = service.priceFrom + (faces - 1) * perExtraFace + zone.fee;

  return {
    ok: true,
    amounts: { total, deposit: Math.round(total * 0.5) },
    alreadyPaid: booking.status === "paid",
  };
}
