/**
 * Post-deploy smoke test. Usage: npm run smoke [-- https://preview-url]
 * Checks every URL in the sitemap loads, and that the key APIs reject bad
 * input the way they should. Sends no real bookings or payments.
 */
const base = (process.argv[2] ?? process.env.SMOKE_BASE_URL ?? "https://www.gleambytemi.com").replace(/\/$/, "");
let failures = 0;

function report(ok: boolean, label: string, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
}

async function httpStatus(path: string, init?: RequestInit): Promise<number> {
  const res = await fetch(base + path, { redirect: "manual", ...init });
  return res.status;
}

async function main() {
  console.log(`Smoke testing ${base}\n`);

  const sitemap = await fetch(`${base}/sitemap.xml`);
  const xml = sitemap.ok ? await sitemap.text() : "";
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  report(paths.length > 0, "sitemap.xml lists pages", `${paths.length} urls`);

  for (const path of [...new Set(paths)]) {
    const code = await httpStatus(path);
    report(code === 200, `GET ${path}`, String(code));
  }

  const json = { "Content-Type": "application/json", Origin: base };
  report((await httpStatus("/api/booking", { method: "POST", headers: json, body: "{}" })) === 400, "POST /api/booking rejects an empty request");
  report((await httpStatus("/api/ask-question", { method: "POST", headers: json, body: "{}" })) === 400, "POST /api/ask-question rejects an empty request");
  report((await httpStatus("/api/paystack/webhook", { method: "POST", headers: json, body: "{}" })) === 401, "POST /api/paystack/webhook rejects an unsigned request");
  report((await httpStatus("/api/paystack/verify")) === 400, "GET /api/paystack/verify needs a reference");

  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
