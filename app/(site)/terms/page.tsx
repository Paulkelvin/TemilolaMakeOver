import { createPageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site-config";
import { PageHero } from "@/components/sections/PageHero";
import { SectionWrapper } from "@/components/ui/BackgroundDecor";
import { Container } from "@/components/ui/Container";

export const metadata = createPageMetadata({
  title: "Terms of Service",
  description: `Simple terms for booking ${siteConfig.brand}: deposits, changing your date, refunds and what to expect.`,
  path: "/terms",
});

const strong = "text-text-primary";

export default function TermsPage() {
  return (
    <>
      <PageHero label="Legal" title="Terms of Service" />

      <SectionWrapper>
        <Container size="narrow">
          <div className="space-y-8 text-text-muted leading-relaxed">
            <p className="text-sm text-text-muted">Last updated: 9 December 2026</p>

            <p>
              These are the simple rules for booking with us. When you pay your
              deposit, you agree to them.
            </p>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Booking and deposit
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>To book, you pay a deposit. The deposit is half (50%) of the price.</li>
                <li>
                  The deposit holds your date. We say no to other clients for that
                  day.
                </li>
                <li>You pay the rest on or before the day of your appointment.</li>
                <li>We confirm your booking in writing after we get your deposit.</li>
                <li>
                  The deposit is not refundable, except in the cases listed under
                  &ldquo;Refunds&rdquo; below.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Changing or cancelling your booking
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className={strong}>5 days or more before your appointment:</strong>{" "}
                  you can change your date one time for free, if we are free on
                  the new day. Or you can cancel and ask for a refund.
                </li>
                <li>
                  <strong className={strong}>Less than 5 days before:</strong> you
                  lose your deposit. We can give you a new date only if we are
                  free, and you pay a new deposit for it.
                </li>
                <li>
                  <strong className={strong}>Less than 48 hours before, or you do not show up:</strong>{" "}
                  you lose your deposit. You may still need to pay the rest of the
                  price.
                </li>
              </ul>
              <p className="mt-3">Please tell us as early as you can.</p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Refunds
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  We only give refunds if you cancel 5 days or more before your
                  appointment, or if we cancel or cannot do your makeup.
                </li>
                <li>
                  <strong className={strong}>If you cancel:</strong> we keep 20% of
                  the money you paid. This is an admin charge for our time and the
                  day we held for you. We also keep any payment fees we cannot get
                  back. We send you the rest.
                </li>
                <li>
                  <strong className={strong}>If we cancel or cannot do your makeup:</strong>{" "}
                  you get all your money back. There is no charge.
                </li>
                <li>
                  <strong className={strong}>How to ask:</strong> send us a message
                  with your name, your booking date and your payment reference. We
                  will tell you the amount before we refund you.
                </li>
                <li>
                  We send the refund back the same way you paid. It can take a few
                  working days to show in your bank.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Prices
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Prices on our website are &ldquo;starting from&rdquo; prices.
                </li>
                <li>
                  Your final price depends on your place, your date, how many
                  people we are doing, and what you ask for.
                </li>
                <li>
                  We give you the full price in writing before you pay a deposit.
                  There are no hidden charges.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Travel and home service
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>We come to you anywhere in Lagos and nearby areas.</li>
                <li>
                  There is a travel fee in every part of Lagos. The fee depends on
                  your area.
                </li>
                <li>
                  For places outside Lagos, we talk about the travel cost with you
                  before you book.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                On the day
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>We arrive on time, with all our tools.</li>
                <li>
                  For home service, please give us a clean place with good light
                  and a power socket.
                </li>
                <li>
                  We can say no, or stop, if the place is not safe or not right
                  for makeup.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                What we need from you
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Come with a clean face, with no makeup or skin products, unless
                  we tell you something different.
                </li>
                <li>
                  Tell us before your session if you have any allergies or skin
                  problems.
                </li>
                <li>
                  For brides, we suggest a trial session so your look is exactly
                  right.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Photos
              </h2>
              <p>
                We may take photos of your finished look for our portfolio and
                social media. If you do not want this, tell us before or during
                your session. We will respect that.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl text-text-primary mb-3">
                Questions?
              </h2>
              <p>
                Email us at{" "}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="text-accent-rose hover:underline"
                >
                  {siteConfig.email}
                </a>{" "}
                or call {siteConfig.phone}.
              </p>
            </section>
          </div>
        </Container>
      </SectionWrapper>
    </>
  );
}
