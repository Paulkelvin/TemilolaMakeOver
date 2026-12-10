import { z } from "zod";
import { normalizePhone } from "./phone";

export const bookingSchema = z
  .object({
    name: z.string().min(2, "Please enter your full name"),
    phone: z.string().superRefine((val, ctx) => {
      const r = normalizePhone(val);
      if (!r.ok) ctx.addIssue({ code: "custom", message: r.error });
    }),
    // Not asked on the booking form any more: it is collected on the payment step,
    // where Paystack needs it anyway. Kept in the type so older callers still work.
    email: z.string().trim().max(254).optional(),
    // Most clients use WhatsApp on the same number; some don't. When they don't,
    // they can give a different WhatsApp number (optional).
    phoneIsWhatsApp: z.boolean(),
    whatsappNumber: z.string().optional(),
    service: z.string().min(1, "Please select a service"),
    eventDate: z.string().min(1, "Please select your event date"),
    // Where the event is, so we know where we are going. It does not affect the price:
    // one flat transport fee applies to every booking.
    eventLocation: z.string().trim().min(2, "Please tell us the area of your event").max(200),
    travelZone: z.string().optional(),
    numberOfFaces: z
      .number({ message: "Please enter number of faces" })
      .min(1, "At least 1 face is required"),
    preferredTime: z.string().optional(),
    message: z.string().optional(),
    termsAccepted: z
      .boolean()
      .refine((v) => v === true, { message: "Please tick the box to agree to the terms and conditions" }),
  })
  .superRefine((val, ctx) => {
    if (!val.phoneIsWhatsApp && val.whatsappNumber?.trim()) {
      const r = normalizePhone(val.whatsappNumber);
      if (!r.ok) ctx.addIssue({ code: "custom", path: ["whatsappNumber"], message: r.error });
    }
  });

export type BookingFormValues = z.infer<typeof bookingSchema>;
