import { defineType, defineField } from "sanity";
import { MailIcon } from "lucide-react";

export const subscriberSchema = defineType({
  name: "subscriber",
  title: "Newsletter Subscriber",
  type: "document",
  icon: MailIcon,
  description:
    "People who signed up for the newsletter on the website. Created automatically; one document per email address.",
  fields: [
    defineField({ name: "email", title: "Email", type: "string", readOnly: true }),
    defineField({ name: "subscribedAt", title: "Subscribed At", type: "datetime", readOnly: true }),
    defineField({ name: "source", title: "Where they signed up", type: "string", readOnly: true }),
    defineField({
      name: "unsubscribed",
      title: "Unsubscribed",
      type: "boolean",
      initialValue: false,
      description: "Tick this if they ask to stop receiving emails, so they are left out of any export you use for mailings.",
    }),
  ],
  orderings: [
    { title: "Newest first", name: "subscribedDesc", by: [{ field: "subscribedAt", direction: "desc" }] },
  ],
  preview: { select: { title: "email", subtitle: "subscribedAt" } },
});
