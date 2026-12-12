import { safeEqual } from "@/lib/security/safe-compare";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { sendPaymentConfirmation } from "@/lib/email";
import { createNotification } from "@/lib/intelligence/notifications";
import { recordPayment } from "@/lib/payments";
import { alertOwner } from "@/lib/alerts";

export async function POST(request: Request) {
  try {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      return NextResponse.json({ error: "Not configured" }, { status: 503 });
    }

    const body = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    const hash = crypto.createHmac("sha512", secret).update(body).digest("hex");
    if (!safeEqual(hash, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(body);

    if (event.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const { reference, amount, currency, customer, metadata, paid_at } = event.data;
    const amountNaira = amount / 100;

    console.log("[Paystack Webhook] Payment confirmed", {
      reference,
      amount: amountNaira,
      currency,
      email: customer?.email,
      metadata,
    });

    // The booking update is the one step that must succeed. If it throws we
    // return 500 so Paystack retries the webhook (it keeps retrying on non-2xx).
    // Everything else below is best-effort and only runs the first time a
    // reference is recorded, so retries don't send duplicate emails.
    let result;
    try {
      result = await recordPayment({ reference, amount: amountNaira, paidAt: paid_at, metadata });
    } catch (err) {
      console.error("[Paystack Webhook] Could not record payment, asking Paystack to retry", err);
      await alertOwner(
        "webhook-record",
        "A payment could not be saved to its booking",
        `Paystack reference ${reference}, ₦${amountNaira.toLocaleString()}. Paystack will retry, but check Sanity and the Paystack dashboard if this keeps happening.\n\n${err instanceof Error ? err.message : String(err)}`
      );
      return NextResponse.json({ error: "Could not record payment" }, { status: 500 });
    }

    if (!result.recorded) {
      if (!result.bookingId) {
        console.error("[Paystack Webhook] Payment has no matching booking", { reference });
        await createNotification({
          kind: "payment_confirmed",
          severity: "critical",
          title: `Payment received but no booking matched: ₦${amountNaira.toLocaleString()}`,
          body: `Reference ${reference} (${customer?.email ?? "no email"}). Match it to a booking manually.`,
          metadata: { reference, amount: amountNaira, email: customer?.email },
        }).catch(() => {});
      }
      return NextResponse.json({ received: true });
    }

    const fields: { variable_name: string; value: string }[] = Array.isArray(metadata?.custom_fields)
      ? metadata.custom_fields
      : [];
    const get = (n: string, d: string) => fields.find((f) => f.variable_name === n)?.value ?? d;
    const clientName = get("client_name", "Client");
    const service = get("service", "Makeup Service");
    const eventDate = get("event_date", "");
    const clientEmail = customer?.email as string | undefined;

    const tasks: Promise<unknown>[] = [
      createNotification({
        kind: "payment_confirmed",
        severity: "info",
        title: `Payment confirmed: ₦${amountNaira.toLocaleString()} from ${clientName}`,
        body: `${service} — ref ${reference}`,
        metadata: { reference, amount: amountNaira, email: clientEmail, service },
      }),
    ];

    if (clientEmail) {
      tasks.push(
        sendPaymentConfirmation({
          name: clientName,
          email: clientEmail,
          service,
          eventDate,
          amountPaid: amountNaira,
          currency: currency ?? "NGN",
          reference,
          paymentType: result.paymentType,
        })
      );
    }

    const webhookUrl = process.env.BOOKING_WEBHOOK_URL;
    if (webhookUrl) {
      tasks.push(
        fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: result.paymentType === "full" ? "full_payment_confirmed" : "deposit_confirmed",
            reference,
            amount: amountNaira,
            currency,
            email: clientEmail,
            metadata,
          }),
        })
      );
    }

    const settled = await Promise.allSettled(tasks);
    settled.forEach((s) => {
      if (s.status === "rejected") console.error("[Paystack Webhook] side effect failed", s.reason);
    });

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Paystack Webhook] Unexpected error", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
