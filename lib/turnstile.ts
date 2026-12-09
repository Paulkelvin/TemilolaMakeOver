/**
 * Cloudflare Turnstile check. Does nothing until TURNSTILE_SECRET_KEY is set,
 * so the site works exactly as before until the keys are added in Vercel.
 */
export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token || typeof token !== "string" || token.length > 2048) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    // If Cloudflare itself is unreachable, don't lock real customers out.
    console.error("[Turnstile] verification unavailable, allowing request", err);
    return true;
  }
}
