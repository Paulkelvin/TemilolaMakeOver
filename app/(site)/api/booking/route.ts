import { encryptField } from "@/lib/security/pii";
import { FLAT_TRAVEL_FEE, FLAT_TRAVEL_ZONE } from "@/data/travel-fee";
import { NextResponse } from "next/server";
import { sendBookingNotification, sendBookingConfirmation } from "@/lib/email";
import { writeClient } from "@/sanity/write-client";
import { isRateLimited, getClientIp } from "@/lib/rate-limit";
import { normalizePhone } from "@/lib/validations/phone";
import { findExistingBooking } from "@/lib/existing-booking";
import { alertOwner } from "@/lib/alerts";
import { verifyTurnstile } from "@/lib/turnstile";

interface BookingPayload {
  name: string;
  phone: string;
  email?: string;
  phoneIsWhatsApp?: boolean;
  whatsappNumber?: string;
  service: string;
  eventType?: string;
  eventDate: string;
  location?: string;
  travelZone?: string;
  travelFee?: number | null;
  faces: string;
  preferredTime?: string;
  message?: string;
}

function validate(body: unknown): body is BookingPayload {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.name === "string" &&
    b.name.trim().length > 0 &&
    b.name.trim().length <= 100 &&
    typeof b.phone === "string" &&
    b.phone.trim().length <= 25 &&
    normalizePhone(b.phone).ok &&
    typeof b.service === "string" &&
    b.service.trim().length > 0 &&
    typeof b.eventDate === "string" &&
    b.eventDate.trim().length > 0 &&
    typeof b.faces === "string" &&
    Number.isInteger(Number(b.faces)) &&
    Number(b.faces) >= 1 &&
    Number(b.faces) <= 20 &&
    (b.location === undefined || (typeof b.location === "string" && b.location.length <= 200)) &&
    b.service.length <= 100 &&
    b.eventDate.length <= 40 &&
    (b.email === undefined ||
      b.email === "" ||
      (typeof b.email === "string" &&
        b.email.trim().length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email.trim()))) &&
    (b.phoneIsWhatsApp === undefined || typeof b.phoneIsWhatsApp === "boolean") &&
    (b.whatsappNumber === undefined || b.whatsappNumber === "" || typeof b.whatsappNumber === "string") &&
    (b.message === undefined ||
      b.message === "" ||
      (typeof b.message === "string" && b.message.length <= 2000))
  );
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const requestOrigin = new URL(request.url).origin;
  if (origin === requestOrigin) return true;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.gleambytemi.com";
  const allowed = [siteUrl, "http://localhost:3000", "http://localhost:3001"];
  return allowed.some((u) => origin === u.replace(/\/$/, ""));
}

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { error: "Request origin not allowed." },
        { status: 403 }
      );
    }

    const ip = getClientIp(request);

    // Burst limit per IP, plus a slower hourly cap so a script can't just
    // pace itself under the per-minute limit.
    if (
      isRateLimited(`booking:${ip}`, { windowMs: 60_000, max: 5 }) ||
      isRateLimited(`booking-hour:${ip}`, { windowMs: 3_600_000, max: 20 })
    ) {
      return NextResponse.json(
        { error: "Too many requests. Please try again in a few minutes." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 20_000) {
      return NextResponse.json({ error: "Request too large." }, { status: 413 });
    }

    const body = await request.json();

    // Honeypot: the form's hidden field is always empty for real users.
    // Pretend success so bots don't learn they were filtered.
    if (body && typeof body === "object" && (body as Record<string, unknown>).website_url) {
      return NextResponse.json({ success: true, sanityBookingId: null });
    }

    if (!validate(body)) {
      return NextResponse.json(
        { error: "Please check your details (especially your phone number) and try again." },
        { status: 400 }
      );
    }

    const human = await verifyTurnstile(
      (body as unknown as Record<string, unknown>).turnstileToken as string | undefined,
      ip
    );
    if (!human) {
      return NextResponse.json(
        { error: "We couldn't verify you're human. Please refresh the page and try again." },
        { status: 400 }
      );
    }

    const phone = normalizePhone(body.phone);
    if (!phone.ok) {
      return NextResponse.json({ error: phone.error }, { status: 400 });
    }
    body.phone = phone.e164;
    body.email = body.email?.trim().toLowerCase() || undefined;
    body.phoneIsWhatsApp = body.phoneIsWhatsApp === true;
    if (body.phoneIsWhatsApp || !body.whatsappNumber?.trim()) {
      body.whatsappNumber = undefined;
    } else {
      const wa = normalizePhone(body.whatsappNumber);
      if (!wa.ok) return NextResponse.json({ error: wa.error }, { status: 400 });
      body.whatsappNumber = wa.e164;
    }

    // Same person, service and date: reuse the booking instead of creating a
    // duplicate. This is what lets a customer whose payment failed come back
    // and get the pay buttons again, without another alert or email for you.
    let existing = null;
    try {
      existing = await findExistingBooking(phone.e164, body.service, body.eventDate);
    } catch (err) {
      console.error("[Booking] duplicate lookup failed, creating a new booking", err);
    }

    if (existing?.status === "paid") {
      return NextResponse.json(
        {
          error:
            "You already have a paid booking for this service and date. We'll be in touch to confirm, or message us on WhatsApp.",
        },
        { status: 409 }
      );
    }

    if (existing) {
      try {
        await writeClient
          .patch(existing._id)
          .set({
            clientName: encryptField(body.name),
            phone: encryptField(body.phone),
            ...(body.email ? { email: encryptField(body.email) } : {}),
            phoneIsWhatsApp: body.phoneIsWhatsApp,
            whatsappNumber: encryptField(body.whatsappNumber),
            eventTime: body.preferredTime ?? "",
            eventLocation: body.location?.trim() || "To be confirmed",
            travelZone: FLAT_TRAVEL_ZONE,
            travelFee: FLAT_TRAVEL_FEE,
            numberOfFaces: Number(body.faces) || 1,
            message: encryptField(body.message),
          })
          .commit();
        return NextResponse.json({
          success: true,
          reused: true,
          message:
            "We already have your booking request. You can complete your payment below.",
          sanityBookingId: existing._id,
        });
      } catch (err) {
        console.error("[Booking] could not update existing booking, creating a new one", err);
      }
    }

    // Same number can't flood the inbox even from rotating IPs.
    if (isRateLimited(`booking-phone:${phone.e164}`, { windowMs: 3_600_000, max: 3 })) {
      return NextResponse.json(
        { error: "We already have your request. We'll be in touch shortly, or message us on WhatsApp." },
        { status: 429, headers: { "Retry-After": "3600" } }
      );
    }

    console.log("[Booking Request]", {
      ...body,
      receivedAt: new Date().toISOString(),
    });

    const webhookUrl = process.env.BOOKING_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).catch((err) => console.error("Webhook failed:", err));
    }

    const emailData = { ...body, location: body.location?.trim() || "To be confirmed" };
    await Promise.allSettled([
      sendBookingNotification(emailData),
      sendBookingConfirmation(emailData),
    ]);

    let sanityBookingId: string | null = null;
    try {
      const doc = await writeClient.create({
        _type: "booking",
        clientName: encryptField(body.name),
        phone: encryptField(body.phone),
        email: encryptField(body.email),
        phoneIsWhatsApp: body.phoneIsWhatsApp,
        whatsappNumber: encryptField(body.whatsappNumber),
        service: body.service,
        eventType: body.eventType ?? "",
        eventDate: body.eventDate,
        eventTime: body.preferredTime ?? "",
        eventLocation: body.location?.trim() || "To be confirmed",
        travelZone: FLAT_TRAVEL_ZONE,
        travelFee: FLAT_TRAVEL_FEE,
        numberOfFaces: Number(body.faces) || 1,
        message: encryptField(body.message),
        status: "pending",
        submittedAt: new Date().toISOString(),
      });
      sanityBookingId = doc._id;
    } catch (err: unknown) {
      console.error("[Sanity booking save failed]", err);
      await alertOwner(
        "booking-save",
        "A booking was NOT saved to Sanity",
        `The customer was told their request was received, but it is not in your Bookings list. Their details are in the booking notification email.\n\nClient: ${body.name}\nPhone: ${body.phone}\nService: ${body.service}\nDate: ${body.eventDate}\n\n${err instanceof Error ? err.message : String(err)}`
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Your booking request has been received. We'll confirm availability and send the next steps.",
      sanityBookingId,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process your request. Please try WhatsApp." },
      { status: 500 }
    );
  }
}
