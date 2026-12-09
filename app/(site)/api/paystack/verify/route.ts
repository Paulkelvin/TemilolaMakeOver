import { NextResponse } from "next/server";
import { verifyTransaction } from "@/lib/paystack";
import { recordPayment } from "@/lib/payments";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");

    if (!reference || !/^GLM-[A-Z0-9]+-[A-Z0-9]+$/.test(reference)) {
      return NextResponse.json(
        { error: "No payment reference provided." },
        { status: 400 }
      );
    }

    const result = await verifyTransaction(reference);
    const { status, amount, currency, customer, metadata, paid_at } = result.data;

    console.log("[Paystack Verification]", {
      reference,
      status,
      amount: amount / 100,
      currency,
      email: customer.email,
      metadata,
      paidAt: paid_at,
    });

    // Second safety net next to the webhook: the customer's return to this page
    // also writes the payment onto the booking (idempotent, so no double count).
    if (status === "success") {
      await recordPayment({ reference, amount: amount / 100, paidAt: paid_at, metadata }).catch((err) =>
        console.error("[Paystack Verify] Could not record payment", err)
      );
    }

    const webhookUrl = process.env.BOOKING_WEBHOOK_URL;
    if (webhookUrl && status === "success") {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "deposit_payment",
          reference,
          amount: amount / 100,
          currency,
          email: customer.email,
          metadata,
          paidAt: paid_at,
        }),
      }).catch((err) => console.error("Payment webhook failed:", err));
    }

    const fields = Array.isArray(metadata?.custom_fields) ? metadata.custom_fields : [];
    const paymentType =
      fields.find((f: { variable_name: string; value: string }) => f.variable_name === "payment_type")?.value === "Full payment"
        ? "full"
        : "deposit";

    return NextResponse.json({
      status,
      paymentType,
      reference,
      amount: amount / 100,
      currency,
    });
  } catch (err) {
    console.error("[Paystack Verify Error]", err);
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
