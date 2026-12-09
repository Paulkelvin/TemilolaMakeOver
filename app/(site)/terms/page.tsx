import { createPageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site-config";
import { PageHero } from "@/components/sections/PageHero";
import { SectionWrapper } from "@/components/ui/BackgroundDecor";
import { Container } from "@/components/ui/Container";

export const metadata = createPageMetadata({
  title: "Terms of Service",
  description: `Terms of service for ${siteConfig.brand}. Booking terms, deposit policy, and service conditions.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <PageHero label="Legal" title="Terms of Service" />

      <SectionWrapper>
        <Container size="narrow">
          <div className="space-y-8 text-text-muted leading-relaxed">
            <p className="text-sm text-text-muted">Last updated: 9 December 2026</p>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Booking &amp; Deposits
              </h2>
              <p>
                All bookings require a 50% deposit to secure your date. Your date
                is held for you and turned away from other clients, so the
                deposit is non-refundable except as set out under Refunds below.
                The remaining balance is due on or before the day of your
                appointment. You will receive written confirmation once your
                deposit is received.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Rescheduling &amp; Cancellations
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-text-primary">7 or more days before your appointment:</strong>{" "}
                  you can move your date once at no cost, subject to
                  availability, or cancel and request a refund as described
                  under Refunds.
                </li>
                <li>
                  <strong className="text-text-primary">Less than 7 days before:</strong>{" "}
                  the deposit is forfeited. A new date is possible only if we have
                  availability, and a new deposit will be needed to hold it.
                </li>
                <li>
                  <strong className="text-text-primary">Less than 48 hours before, or no-show:</strong>{" "}
                  the deposit is forfeited and the full balance may still be due.
                </li>
              </ul>
              <p className="mt-3">
                Please message us as early as you can. We will always
                communicate clearly before any changes to your booking.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Refunds
              </h2>
              <p>
                Refunds are only considered for cancellations made 7 or more days
                before your appointment, or if we have to cancel or cannot
                deliver the service. Approved refunds are made to the original
                payment method.
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-text-primary">If you cancel:</strong>{" "}
                  a refund is subject to an administrative charge of 20% of the
                  amount paid, which covers the time and the held date, plus any
                  payment processing fees that cannot be recovered from our
                  payment provider.
                </li>
                <li>
                  <strong className="text-text-primary">If we cancel or cannot deliver:</strong>{" "}
                  you receive a full refund, with no administrative charge.
                </li>
                <li>
                  <strong className="text-text-primary">How to ask:</strong>{" "}
                  message us with your name, your booking date and your payment
                  reference. We will confirm the amount before refunding.
                </li>
                <li>
                  Refunds can take several business days to show in your account,
                  depending on your bank.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Service Delivery
              </h2>
              <p>
                We arrive on time, prepared, and with a full professional kit.
                For home service bookings, the client is responsible for
                providing a clean, well-lit workspace with access to power. We
                reserve the right to decline or discontinue service in any
                environment that is unsuitable or unsafe.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Pricing
              </h2>
              <p>
                Prices listed on our website are starting prices. Your final
                quote may vary based on your location, event date, number of
                faces, and specific requirements. We provide a clear, itemised
                quote before any deposit is taken. No hidden charges.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Travel &amp; Home Service
              </h2>
              <p>
                We travel across Lagos and nearby areas. A travel fee applies in
                every part of Lagos, depending on your area. For locations outside Lagos,
                travel costs and logistics will be discussed and confirmed before
                booking.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Client Responsibilities
              </h2>
              <p>
                For the best results, arrive with a clean, product-free face
                unless otherwise instructed. Please communicate any skin
                allergies, sensitivities, or conditions before your session. We
                recommend a trial session for bridal bookings to ensure your
                look is exactly right.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Photos &amp; Portfolio
              </h2>
              <p>
                We may photograph completed looks for our portfolio and social
                media. If you prefer not to have your images shared, please let
                us know before or during your session and we will respect your
                wishes.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Contact
              </h2>
              <p>
                For questions about these terms, contact us at{" "}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="text-accent-rose hover:underline"
                >
                  {siteConfig.email}
                </a>{" "}
                or {siteConfig.phone}.
              </p>
            </section>
          </div>
        </Container>
      </SectionWrapper>
    </>
  );
}
