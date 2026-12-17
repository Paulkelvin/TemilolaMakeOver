import { getServices, getFaqItemsByCategory } from "@/sanity/fetch";
import { siteConfig } from "@/lib/site-config";
import { pricingPageCopy, seoCopy } from "@/data/copy";
import { pricingFactors, pricingTableData } from "@/data/packages";
import { createPageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { SectionWrapper } from "@/components/ui/BackgroundDecor";
import { PricingCard } from "@/components/sections/PricingCard";
import { PricingComparisonTable } from "@/components/sections/PricingComparisonTable";
import { PricingFAQ } from "@/components/sections/PricingFAQ";
import { CTASection } from "@/components/sections/CTASection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/Reveal";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import Link from "next/link";
import { PricingJsonLd, FAQPageJsonLd } from "@/lib/seo/structured-data";
import { formatPrice } from "@/lib/utils";
import { FLAT_TRAVEL_FEE } from "@/data/travel-fee";
import { GROUP_PRICE_PER_FACE } from "@/data/packages";

export async function generateMetadata() {
  // Built from the live prices so the description can never go out of date.
  const services = await getServices();
  const prices = services.map((s) => s.priceFrom).filter((n): n is number => typeof n === "number" && n > 0);
  const from = prices.length ? Math.min(...prices) : null;
  return createPageMetadata({
    title: seoCopy.pricing.title,
    description: from
      ? `Makeup artist prices in Lagos: single looks from ${formatPrice(from)}, group bookings from ${formatPrice(GROUP_PRICE_PER_FACE)} per face, plus a flat ${formatPrice(FLAT_TRAVEL_FEE)} transport fee. Pay securely online to book your date.`
      : seoCopy.pricing.description,
    path: "/pricing",
  });
}

export default async function PricingPage() {
  const { getPageCopy } = await import("@/sanity/fetch");
  const [services, faqItems, pageCopy] = await Promise.all([
    getServices(),
    getFaqItemsByCategory("pricing"),
    getPageCopy("pricing"),
  ]);
  const copy = pricingPageCopy;
  const quoteUrl = buildWhatsAppUrl({ intent: "quote" });

  return (
    <>
      <PricingJsonLd services={services} />
      {faqItems.length > 0 && <FAQPageJsonLd items={faqItems} />}
      <PageHero
        label={copy.hero.label}
        title={pageCopy.heroTitle ?? copy.hero.title}
        subtitle={pageCopy.heroSubtitle ?? copy.hero.subtitle}
      />

      <SectionWrapper variant="blush">
        <Container>
          <SectionHeading
            label={copy.hero.label}
            title="Makeup Packages & Prices"
            subtitle="Transparent starting prices for every service — your final quote depends on your event details."
            compact
          />
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <StaggerItem key={service.id}>
                <PricingCard pkg={service} />
              </StaggerItem>
            ))}
          </StaggerGrid>

          <Reveal className="mt-12 rounded-2xl border border-border bg-card p-6 md:p-8 text-center">
            <p className="text-sm text-text-muted">{siteConfig.pricingDisclaimer}</p>
            <p className="mt-3 text-xs text-text-muted">
              Pay securely online by card, bank transfer, USSD or OPay · 50% deposit or full amount · Confirmation sent to your email
            </p>
          </Reveal>
        </Container>
      </SectionWrapper>

      <SectionWrapper>
        <Container>
          <div className="grid md:grid-cols-2 gap-12">
            <Reveal>
              <SectionHeading
                label="Pricing Guide"
                title={copy.explanation.title}
                align="left"
              />
              <p className="text-text-muted leading-relaxed -mt-8 mb-6">
                {copy.explanation.body}
              </p>
              <ul className="space-y-3">
                {pricingFactors.map((factor) => (
                  <li
                    key={factor}
                    className="flex items-start gap-2 text-sm text-text-muted"
                  >
                    <span className="text-accent-gold mt-1">—</span>
                    {factor}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal>
              <div className="space-y-6">
                <div className="rounded-2xl border border-border bg-bg-blush p-6">
                  <h3 className="font-display text-xl text-text-primary">
                    {copy.deposit.title}
                  </h3>
                  <p className="mt-2 text-sm text-text-muted leading-relaxed">
                    {copy.deposit.body}
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="font-display text-xl text-text-primary">
                    {copy.travel.title}
                  </h3>
                  <p className="mt-2 text-sm text-text-muted leading-relaxed">
                    {copy.travel.body}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-12 text-center">
            <Button href={quoteUrl} external variant="primary" size="lg">
              {copy.finalCta.cta}
            </Button>
            <p className="mt-4 text-sm text-text-muted">
              Want a detailed cost breakdown?{" "}
              <Link href="/blog/how-much-does-bridal-makeup-cost-in-lagos" className="text-accent-rose font-medium hover:underline">
                Read our Lagos bridal makeup pricing guide →
              </Link>
            </p>
          </Reveal>
        </Container>
      </SectionWrapper>

      <SectionWrapper variant="blush">
        <Container>
          <PricingComparisonTable data={pricingTableData} />
        </Container>
      </SectionWrapper>

      <SectionWrapper>
        <Container>
          <PricingFAQ items={faqItems} />
          <Reveal className="mt-8 text-center">
            <Link
              href="/faq"
              className="inline-flex min-h-11 items-center text-sm text-accent-rose font-medium hover:underline"
            >
              View all FAQs →
            </Link>
          </Reveal>
        </Container>
      </SectionWrapper>

      <CTASection
        title={copy.finalCta.headline}
        subtitle={copy.finalCta.subtitle}
        location="pricing_page"
      />
    </>
  );
}
