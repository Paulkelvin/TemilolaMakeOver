import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { writeClient } from "@/sanity/write-client";
import { isRateLimited, getClientIp } from "@/lib/rate-limit";
import { alertOwner } from "@/lib/alerts";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (
      isRateLimited(`newsletter:${ip}`, { windowMs: 60_000, max: 3 }) ||
      isRateLimited(`newsletter-hour:${ip}`, { windowMs: 3_600_000, max: 10 })
    ) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again in a little while." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    if (Number(request.headers.get("content-length") ?? 0) > 2_000) {
      return NextResponse.json({ error: "Request too large." }, { status: 413 });
    }

    const { email } = await request.json();

    if (!email || typeof email !== "string" || email.trim().length > 254 || !EMAIL.test(email.trim())) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const normalised = email.trim().toLowerCase();
    const subscribedAt = new Date().toISOString();

    // One document per address (the id is a hash of the email), so signing up
    // twice never creates a duplicate and never overwrites the first signup date.
    try {
      await writeClient.createIfNotExists({
        _id: `subscriber-${createHash("sha256").update(normalised).digest("hex").slice(0, 32)}`,
        _type: "subscriber",
        email: normalised,
        subscribedAt,
        source: "Blog newsletter box",
        unsubscribed: false,
      });
    } catch (err) {
      console.error("[Newsletter] could not save subscriber", err);
      await alertOwner(
        "newsletter-save",
        "A newsletter signup was NOT saved",
        `Email: ${normalised}\n\n${err instanceof Error ? err.message : String(err)}`
      );
      return NextResponse.json(
        { error: "Something went wrong. Please try again." },
        { status: 500 }
      );
    }

    const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalised, subscribedAt }),
      }).catch((err) => console.error("Newsletter webhook failed:", err));
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
