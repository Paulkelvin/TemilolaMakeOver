"use client";

import { useState } from "react";
import { BadgeCheck, Loader2, Wallet } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PayDepositButtonProps {
  email: string;
  name: string;
  service: string;
  depositAmount: number;
  /** When set, a second "Pay in full" button is shown next to the deposit option. */
  fullAmount?: number | null;
  eventDate?: string;
  sanityBookingId?: string | null;
  className?: string;
}

export function PayDepositButton({
  email: initialEmail,
  name,
  service,
  depositAmount,
  fullAmount,
  eventDate,
  sanityBookingId,
  className,
}: PayDepositButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [activeType, setActiveType] = useState<"deposit" | "full">("deposit");
  const [errorMsg, setErrorMsg] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const needsEmail = !initialEmail;

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

  async function handlePay(paymentType: "deposit" | "full") {
    if (!email || !isValidEmail) {
      setStatus("error");
      setErrorMsg("Please enter a valid email address (e.g. name@example.com)");
      return;
    }
    setActiveType(paymentType);
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          amount: paymentType === "full" && fullAmount ? fullAmount : depositAmount,
          paymentType,
          name,
          service,
          eventDate,
          sanityBookingId: sanityBookingId ?? undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Payment initialization failed");
      }

      window.location.href = data.authorization_url;
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : "Couldn’t connect to payment. Please try again or pay via bank transfer."
      );
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      {needsEmail && (
        <div className="text-left">
          <label htmlFor="pay-email" className="mb-1.5 block text-xs font-medium text-text-primary">
            Your email <span className="font-normal text-text-muted">(your receipt is sent here)</span>
          </label>
          <input
            id="pay-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-full border border-border bg-white px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted/60 focus:border-accent-rose focus:ring-1 focus:ring-accent-rose/30 transition-colors"
          />
        </div>
      )}
      <button
        type="button"
        onClick={() => handlePay("deposit")}
        disabled={status === "loading"}
        className="w-full flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-rose hover:bg-accent-rose-dark text-white font-medium text-sm px-4 py-3 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {status === "loading" && activeType === "deposit" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Connecting to Paystack...
          </>
        ) : (
          <>
            <Wallet className="w-4 h-4 shrink-0" />
            Pay {formatPrice(depositAmount)} deposit
          </>
        )}
      </button>
      {fullAmount ? (
        <button
          type="button"
          onClick={() => handlePay("full")}
          disabled={status === "loading"}
          className="w-full flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-accent-rose text-accent-rose hover:bg-accent-rose/5 font-medium text-sm px-4 py-3 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {status === "loading" && activeType === "full" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Connecting to Paystack...
            </>
          ) : (
            <>
              <BadgeCheck className="w-4 h-4 shrink-0" />
              Pay {formatPrice(fullAmount)} in full
            </>
          )}
        </button>
      ) : null}
      <p className="text-center text-xs text-text-muted">
        Secure checkout by Paystack: card, bank transfer, USSD or OPay · Confirmation sent to your email
      </p>
      {status === "error" && errorMsg && (
        <p className="text-xs text-red-500 text-center">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
