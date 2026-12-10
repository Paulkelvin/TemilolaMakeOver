import { z } from "zod";
import { normalizePhone } from "./phone";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const bookingSchema = z
  .object({
    name: z.string().min(2, "Please enter your full name"),
    phone: z.string().superRefine((val, ctx) => {
      const r = normalizePhone(val);
      if (!r.ok) ctx.addIssue({ code: "custom", message: r.error });
    }),
    email: z
      .string()
      .trim()
      .min(1, "Please enter your email address")
      .regex(EMAIL, "Please enter a valid email address, e.g. name@example.com")
      .max(254, "That email address is too long"),
    // Most clients use WhatsApp on the same number; some don't. When they don't,
    // they can give a different WhatsApp number (optional).
    phoneIsWhatsApp: z.boolean(),
    whatsappNumber: z.string().optional(),
    service: z.string().min(1, "Please select a service"),
    eventDate: z.string().min(1, "Please select your event date"),
    eventLocation: z.string().min(2, "Please select your event area"),
    travelZone: z.string().min(1, "Please select your event area"),
    numberOfFaces: z
      .number({ message: "Please enter number of faces" })
      .min(1, "At least 1 face is required"),
    preferredTime: z.string().optional(),
    message: z.string().optional(),
    termsAccepted: z
      .boolean()
      .refine((v) => v === true, { message: "Please tick the box to agree to the Terms" }),
  })
  .superRefine((val, ctx) => {
    if (!val.phoneIsWhatsApp && val.whatsappNumber?.trim()) {
      const r = normalizePhone(val.whatsappNumber);
      if (!r.ok) ctx.addIssue({ code: "custom", path: ["whatsappNumber"], message: r.error });
    }
  });

export type BookingFormValues = z.infer<typeof bookingSchema>;
