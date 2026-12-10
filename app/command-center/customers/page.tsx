import { client } from "@/sanity/client";
import {
  getCustomerSummary,
  getReviewTrend,
  getStyleOccasionPopularityFromTestimonials,
} from "@/lib/intelligence/sources/sanity";
import { MetricBadge } from "@/components/command-center/MetricBadge";
import { formatPrice } from "@/lib/utils";
import { getContacts } from "@/lib/command-center/contacts";

export default async function CustomersPage() {
  const contacts = await getContacts();
  const [summary, reviews, popularity] = await Promise.all([
    getCustomerSummary(client),
    getReviewTrend(client),
    getStyleOccasionPopularityFromTestimonials(client),
  ]);

  return (
    <div>
      <h1 className="cc-page-title">Customers</h1>
      <p className="cc-page-dek">
        A per-person lens on the same booking data — de-duplicated by email/phone, no separate customer
        records to maintain.
      </p>

      <div className="cc-tiles">
        <div className="cc-tile">
          <div className="cc-tile__label">Unique customers</div>
          <div className="cc-tile__value">{summary.uniqueCustomers}</div>
          <MetricBadge source="sanity" freshness="live" />
        </div>
        <div className="cc-tile">
          <div className="cc-tile__label">Returning</div>
          <div className="cc-tile__value">{summary.returningCustomers}</div>
          <MetricBadge source="sanity" freshness="live" />
        </div>
        <div className="cc-tile">
          <div className="cc-tile__label">Average spend</div>
          <div className="cc-tile__value">{summary.averageSpend !== null ? formatPrice(summary.averageSpend) : "—"}</div>
          <MetricBadge source="paystack" freshness="live" />
        </div>
        <div className="cc-tile">
          <div className="cc-tile__label">Reviews (last 90d)</div>
          <div className="cc-tile__value">
            {reviews.recent90Days}
            <span style={{ fontSize: "0.75rem", color: "var(--cc-text-muted)" }}> / {reviews.total} total</span>
          </div>
          <MetricBadge source="sanity" freshness="live" />
        </div>
      </div>

      <div className="cc-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: "1.0625rem" }}>Contact list ({contacts.length})</h2>
          <a
            href="/api/command-center/contacts"
            download
            style={{ padding: "8px 14px", borderRadius: 8, background: "var(--cc-accent, #c9553c)", color: "#fff", fontSize: "0.8125rem", fontWeight: 600, textDecoration: "none" }}
          >
            Download CSV
          </a>
        </div>
        <p style={{ fontSize: "0.8125rem", color: "var(--cc-text-muted)", margin: "8px 0 12px" }}>
          Everyone who has booked or joined the newsletter, one row per person (merged by email or phone).
        </p>
        {contacts.length === 0 && <div className="cc-empty">No contacts yet.</div>}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--cc-text-muted)" }}>
                {["Name", "Phone", "WhatsApp", "Email", "Source", "Bookings"].map((h) => (
                  <th key={h} style={{ padding: "6px 10px 6px 0", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {contacts.map((c, i) => (
                <tr key={`${c.email}-${c.phone}-${i}`} style={{ borderTop: "1px solid var(--cc-border, #e7e0dc)" }}>
                  <td style={{ padding: "8px 10px 8px 0" }}>{c.name || "—"}</td>
                  <td style={{ padding: "8px 10px 8px 0", whiteSpace: "nowrap" }}>{c.phone || "—"}</td>
                  <td style={{ padding: "8px 10px 8px 0", whiteSpace: "nowrap" }}>
                    {c.whatsapp ? c.whatsapp : c.sources.includes("Booking") ? "Not on WhatsApp" : "—"}
                  </td>
                  <td style={{ padding: "8px 10px 8px 0" }}>{c.email || "—"}{c.unsubscribed ? " (unsubscribed)" : ""}</td>
                  <td style={{ padding: "8px 10px 8px 0", whiteSpace: "nowrap" }}>{c.sources.join(" + ")}</td>
                  <td style={{ padding: "8px 0" }}>{c.bookings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="cc-card">
        <h2 style={{ margin: "0 0 12px", fontSize: "1.0625rem" }}>Popular by booking</h2>
        <h3 style={{ margin: "0 0 8px", fontSize: "0.875rem", color: "var(--cc-text-muted)" }}>Services</h3>
        {summary.topServices.length === 0 && <div className="cc-empty">No confirmed/paid bookings yet.</div>}
        {summary.topServices.map((s) => (
          <div key={s.label} className="cc-pending-row"><span style={{ color: "var(--cc-text)" }}>{s.label}</span><span>{s.count}</span></div>
        ))}
        <h3 style={{ margin: "16px 0 8px", fontSize: "0.875rem", color: "var(--cc-text-muted)" }}>Locations</h3>
        {summary.topLocations.length === 0 && <div className="cc-empty">No confirmed/paid bookings yet.</div>}
        {summary.topLocations.map((l) => (
          <div key={l.label} className="cc-pending-row"><span style={{ color: "var(--cc-text)" }}>{l.label}</span><span>{l.count}</span></div>
        ))}
      </div>

      <div className="cc-card">
        <h2 style={{ margin: "0 0 6px", fontSize: "1.0625rem" }}>Popular by style &amp; occasion</h2>
        <p style={{ fontSize: "0.8125rem", color: "var(--cc-text-muted)", margin: "0 0 12px" }}>
          Bookings don&rsquo;t capture style/occasion directly — this reads tagged testimonials as the closest
          real proxy for what customers actually booked.
        </p>
        <h3 style={{ margin: "0 0 8px", fontSize: "0.875rem", color: "var(--cc-text-muted)" }}>Styles</h3>
        {popularity.topStyles.length === 0 && <div className="cc-empty">No tagged testimonials yet.</div>}
        {popularity.topStyles.map((s) => (
          <div key={s.label} className="cc-pending-row"><span style={{ color: "var(--cc-text)" }}>{s.label}</span><span>{s.count}</span></div>
        ))}
        <h3 style={{ margin: "16px 0 8px", fontSize: "0.875rem", color: "var(--cc-text-muted)" }}>Occasions</h3>
        {popularity.topOccasions.length === 0 && <div className="cc-empty">No tagged testimonials yet.</div>}
        {popularity.topOccasions.map((o) => (
          <div key={o.label} className="cc-pending-row"><span style={{ color: "var(--cc-text)" }}>{o.label}</span><span>{o.count}</span></div>
        ))}
      </div>
    </div>
  );
}
