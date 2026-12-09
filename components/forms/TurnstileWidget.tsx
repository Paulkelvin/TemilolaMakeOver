"use client";

import Script from "next/script";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Renders nothing until NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. */
export function TurnstileWidget() {
  if (!SITE_KEY) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
      <div className="cf-turnstile mt-4" data-sitekey={SITE_KEY} data-theme="light" />
    </>
  );
}

export function readTurnstileToken(form: HTMLFormElement | null): string | undefined {
  const el = form?.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
  return el?.value || undefined;
}
