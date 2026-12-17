import { encryptField } from "@/lib/security/pii";
import { NextResponse } from "next/server";
import { initializeTransaction, generateReference } from "@/lib/paystack";
import { siteConfig } from "@/lib/site-config";
import { isRateLimited, getClientIp } from "@/lib/rate-limit";
import { getExpectedAmounts } from "@/lib/payment-amount";
import { writeClient } from "@/sanity/write-client";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(`paystack-init:${ip}`, { windowMs: 60_000, max: 3 })) {
      return NextResponse.json(
        { error: "Too many payment attempts. Please try again in a minute." },
        { status: 429 }
      );
    }

    if (!process.env.PAYSTACK_SECRET_KEY) {
      return NextResponse.json(
        { error: "Payment is not configured yet. Please pay via bank transfer or WhatsApp." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { email, amount, service, name, eventDate, sanityBookingId } = body;
    const paymentType: "deposit" | "full" = body.paymentType === "full" ? "full" : "deposit";

    if (!email || !amount || !service || !name) {
      return NextResponse.json(
        { error: "Missing required payment details." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address (e.g. name@example.com)" },
        { status: 400 }
      );
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount < 5000 || numAmount > 2000000) {
      return NextResponse.json(
        { error: "Invalid payment amount." },
        { status: 400 }
      );
    }

    // Never trust the amount sent from the browser: work out what this booking
    // owes from Sanity and only accept the deposit or the full total.
    if (!sanityBookingId || typeof sanityBookingId !== "string") {
      return NextResponse.json(
        { error: "We couldn't find your booking. Please pay via WhatsApp or bank transfer." },
        { status: 400 }
      );
    }
    const expected = await getExpectedAmounts(sanityBookingId);
    if (!expected.ok) {
      return NextResponse.json(
        {
          error:
            expected.reason === "quote_only"
              ? "Your booking needs a custom quote. We'll send payment details."
              : "We couldn't confirm the price for your booking. Please pay via WhatsApp or bank transfer.",
        },
        { status: 400 }
      );
    }
    if (expected.alreadyPaid) {
      return NextResponse.json(
        { error: "This booking has already been paid. Thank you!" },
        { status: 409 }
      );
    }
    const allowed = paymentType === "full" ? expected.amounts.total : expected.amounts.deposit;
    if (Math.abs(numAmount - allowed) > 1) {
      return NextResponse.json(
        { error: "The payment amount doesn't match your booking. Please refresh and try again." },
        { status: 400 }
      );
    }

    // Paystack needs an email, so this is where we collect it. Keep it on the
    // booking too, so it shows up in the contact list. A failure here must not
    // stop the payment.
    await writeClient
      .patch(sanityBookingId)
      .set({ email: encryptField(String(email).trim().toLowerCase()) })
      .commit()
      .catch((err: unknown) => console.error("[Paystack init] could not save email on booking", err));

    const reference = generateReference();
    const callbackUrl = `${siteConfig.url}/payment/verify?reference=${reference}`;

    const result = await initializeTransaction({
      email,
      amount: numAmount,
      reference,
      callback_url: callbackUrl,
      metadata: {
        sanity_booking_id: sanityBookingId ?? null,
        custom_fields: [
          { display_name: "Client Name", variable_name: "client_name", value: name },
          { display_name: "Service", variable_name: "service", value: service },
          { display_name: "Event Date", variable_name: "event_date", value: eventDate ?? "Not specified" },
          { display_name: "Payment Type", variable_name: "payment_type", value: paymentType === "full" ? "Full payment" : "Deposit (50%)" },
        ],
      },
    });

    return NextResponse.json({
      authorization_url: result.data.authorization_url,
      reference: result.data.reference,
    });
  } catch (err) {
    console.error("[Paystack Init Error]", err);
    const message = err instanceof Error ? err.message : "";
    const isEmailIssue = /email/i.test(message) || /invalid.*customer/i.test(message);
    return NextResponse.json(
      {
        error: isEmailIssue
          ? "Please enter a valid email address (e.g. name@example.com)"
          : "Unable to initialize payment. Please try again or use WhatsApp.",
      },
      { status: isEmailIssue ? 400 : 500 }
    );
  }
}
