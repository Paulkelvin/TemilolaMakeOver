import { siteConfig } from "./site-config";
import type { BookingFormValues } from "./validations/booking";
import { FLAT_TRAVEL_FEE } from "@/data/travel-fee";
import { formatPrice } from "./utils";

export function buildBookingWhatsAppMessage(data: BookingFormValues): string {
  return `Hello, I'd like to book a makeup session.

Name: ${data.name}
Phone: ${data.phone}
Service: ${data.service}
Event Date: ${data.eventDate}
Area: ${data.eventLocation}
Transport fee: ${formatPrice(FLAT_TRAVEL_FEE)} (flat)
Number of Faces: ${data.numberOfFaces}
${data.preferredTime ? `Preferred Time: ${data.preferredTime}\n` : ""}${data.message ? `Message / Inspiration: ${data.message}` : ""}`.trim();
}

export function getBookingWhatsAppUrl(data: BookingFormValues): string {
  const message = buildBookingWhatsAppMessage(data);
  return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;
}
