import { defineField, defineType } from "sanity";

export const bookingSchema = defineType({
  name: "booking",
  title: "Bookings",
  type: "document",
  fields: [
    defineField({ name: "clientName", title: "Client Name", type: "string" }),
    defineField({ name: "phone", title: "Phone", type: "string" }),
    defineField({ name: "email", title: "Email", type: "string" }),
    defineField({
      name: "phoneIsWhatsApp",
      title: "Phone is on WhatsApp",
      type: "boolean",
      description: "Whether the client said the phone number above is on WhatsApp.",
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp Number",
      type: "string",
      description: "Only filled when the client's WhatsApp is a different number from the phone above.",
    }),
    defineField({ name: "service", title: "Service", type: "string" }),
    defineField({ name: "eventType", title: "Event Type", type: "string" }),
    defineField({ name: "eventDate", title: "Event Date", type: "string" }),
    defineField({ name: "eventTime", title: "Preferred Time", type: "string" }),
    defineField({ name: "eventLocation", title: "Location", type: "string" }),
    defineField({ name: "travelZone", title: "Travel Zone", type: "string" }),
    defineField({ name: "travelFee", title: "Travel Fee (₦)", type: "number" }),
    defineField({ name: "numberOfFaces", title: "Number of Faces", type: "number" }),
    defineField({ name: "message", title: "Message / Inspiration", type: "text" }),
    defineField({
      name: "appointmentType",
      title: "Appointment Type",
      type: "string",
      options: { list: [{ title: "Home Service", value: "home" }, { title: "In-Studio", value: "studio" }], layout: "radio" },
    }),
    defineField({
      name: "branch",
      title: "Studio Branch",
      type: "reference",
      to: [{ type: "branch" }],
      description: "Only set when appointmentType is 'studio'.",
    }),
    defineField({
      name: "artist",
      title: "Assigned Artist",
      type: "reference",
      to: [{ type: "artist" }],
      description: "Leave empty while there is only one artist.",
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Confirmed", value: "confirmed" },
          { title: "Paid", value: "paid" },
          { title: "Cancelled", value: "cancelled" },
        ],
        layout: "radio",
      },
      initialValue: "pending",
    }),
    defineField({
      name: "submittedAt",
      title: "Submitted At",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "paidAt",
      title: "Paid At",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "amountPaid",
      title: "Amount Paid (₦)",
      type: "number",
      description: "Set automatically from the Paystack webhook when a deposit is confirmed. This is the number the Command Center's Revenue reads — never inferred from a service's price list.",
    }),
    defineField({
      name: "paymentType",
      title: "Payment Type",
      type: "string",
      options: { list: [{ title: "Deposit (50%)", value: "deposit" }, { title: "Paid in full", value: "full" }] },
      description: "Set automatically from the Paystack webhook: whether the client paid the 50% deposit or the full amount.",
      readOnly: true,
    }),
    defineField({
      name: "paystackReference",
      title: "Paystack Reference",
      type: "string",
      description: "Set automatically from the Paystack webhook. Lets a revenue figure be traced back to the exact transaction in the Paystack dashboard.",
      readOnly: true,
    }),
  ],
  orderings: [
    { title: "Newest first", name: "submittedDesc", by: [{ field: "submittedAt", direction: "desc" }] },
    { title: "Event date", name: "eventDateAsc", by: [{ field: "eventDate", direction: "asc" }] },
  ],
  preview: {
    select: { title: "clientName", subtitle: "eventDate", status: "status" },
    prepare({ title, subtitle, status }) {
      const statusEmoji: Record<string, string> = {
        pending: "🕐",
        confirmed: "✅",
        paid: "💳",
        cancelled: "❌",
      };
      return {
        title: `${statusEmoji[status] ?? "📋"} ${title ?? "Unknown client"}`,
        subtitle: subtitle ? `${subtitle} · ${status}` : status,
      };
    },
  },
});
