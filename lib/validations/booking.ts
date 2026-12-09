import { z } from "zod";
import { normalizePhone } from "./phone";

export const bookingSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  phone: z.string().superRefine((val, ctx) => {
    const r = normalizePhone(val);
    if (!r.ok) ctx.addIssue({ code: "custom", message: r.error });
  }),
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
});

export type BookingFormValues = z.infer<typeof bookingSchema>;
