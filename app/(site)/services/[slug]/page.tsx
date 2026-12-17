import Image from "next/image";
import { notFound } from "next/navigation";
import { getServiceBySlug, getServices, getFaqItemsByService } from "@/sanity/fetch";
import { FAQAccordion } from "@/components/sections/FAQAccordion";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { createPageMetadata } from "@/lib/metadata";
import { ServiceJsonLd, BreadcrumbJsonLd, FAQPageJsonLd } from "@/lib/seo/structured-data";
import { formatPrice } from "@/lib/utils";
import { PageHero } from "@/components/sections/PageHero";
import { SectionWrapper } from "@/components/ui/BackgroundDecor";
import { CTASection } from "@/components/sections/CTASection";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import { Check, Clock, Home } from "lucide-react";

// SEO title/H1 overrides for specific services, targeting confirmed
// high-intent search terms without touching the underlying Sanity
// `service.name` field — that field also drives nav menus, the pricing
// table, and the booking dropdown, where "Bridal Makeup Artist in Lagos"
// would be out of place.
const SEO_OVERRIDES: Record<string, { title: string; h1?: string; description?: string }> = {
  "bridal-makeup": {
    title: "Bridal Makeup Artist in Lagos | Gleam by Temi",
    h1: "Bridal Makeup Artist in Lagos",
    description:
      "Professional bridal makeup artist in Lagos for white weddings and traditional ceremonies. Home and venue service available, with bridal trials to get your look right before the big day.",
  },
  "soft-glam": { title: "Soft Glam Makeup in Lagos" },
  "event-owambe-glam": { title: "Owambe & Event Makeup Artist in Lagos" },
  "photoshoot-makeup": { title: "Photoshoot Makeup Artist in Lagos" },
  "luxury-full-glam": { title: "Luxury Full Glam Makeup in Lagos" },
};

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  const override = SEO_OVERRIDES[slug];
  return createPageMetadata({
    title: override?.title ?? `${service.name} — Makeup Service`,
    description: override?.description ?? service.shortDescription,
    path: `/services/${slug}`,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const faqItems = await getFaqItemsByService(slug);
  const imageUrl = service.imageUrl;
  const bookUrl = `/book?service=${encodeURIComponent(service.slug)}#booking-form`;
  const override = SEO_OVERRIDES[slug];

  return (
    <>
      <ServiceJsonLd
        name={service.name}
        description={service.description}
        slug={service.slug}
        priceFrom={service.priceFrom}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", href: "/" },
          { name: "Services", href: "/services" },
          { name: service.name, href: `/services/${service.slug}` },
        ]}
      />
      {faqItems.length > 0 && <FAQPageJsonLd items={faqItems} />}
      <PageHero
        label={service.bestFor}
        title={override?.h1 ?? service.name}
        subtitle={service.shortDescription}
      />

      <SectionWrapper>
        <Container>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: service.name },
            ]}
          />
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <Reveal>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-text-primary">
                {service.description}
              </h2>

              <p className="mt-4 text-text-muted leading-relaxed">
                <strong className="text-text-primary">Ideal for:</strong>{" "}
                {service.whoFor}
              </p>

              {slug === "bridal-makeup" && (
                <p className="mt-4 text-text-muted leading-relaxed">
                  Whether you&apos;re planning a white wedding or a
                  traditional ceremony, I work with you to create a bridal
                  look that lasts through every part of your day.{" "}
                  {service.homeService && (
                    <>
                      Home and venue service is available{" "}
                      <Link href="/locations" className="text-accent-rose font-medium hover:underline">
                        across Lagos
                      </Link>
                      ,{" "}
                    </>
                  )}
                  and a bridal trial is available to book alongside your
                  wedding date &mdash; see the FAQs below for details.
                </p>
              )}

              {service.priceFrom && (
                <p className="mt-4 font-display text-2xl md:text-3xl font-semibold text-accent-rose">
                  From {formatPrice(service.priceFrom)}
                </p>
              )}

              <ul className="mt-6 space-y-2.5">
                <li className="text-sm font-medium text-text-primary">
                  What&apos;s included:
                </li>
                {service.included.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-text-muted"
                  >
                    <Check className="w-4 h-4 mt-0.5 shrink-0 text-accent-gold" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-4 text-sm text-text-muted">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-accent-rose" />
                  {service.duration}
                </span>
                {service.homeService && (
                  <span className="flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-accent-rose" />
                    Home service available
                  </span>
                )}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={bookUrl} variant="primary" size="lg">
                  Book This Service
                </Button>
                <Button
                  href={buildWhatsAppUrl({ intent: "quote" })}
                  external
                  variant="secondary"
                  size="lg"
                >
                  Request Quote
                </Button>
              </div>
            </Reveal>

            <Reveal>
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-border shadow-lg">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={`${service.name} — Gleam by Temi, Lagos`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-bg-blush flex items-center justify-center">
                    <span className="text-text-muted text-sm">
                      {service.name}
                    </span>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </Container>
      </SectionWrapper>

      <SectionWrapper variant="blush">
        <Container size="narrow">
          <Reveal className="text-center">
            <h3 className="font-display text-xl md:text-2xl text-text-primary mb-4">
              Related Beauty Tips
            </h3>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              <Link href="/blog/how-much-does-bridal-makeup-cost-in-lagos" className="inline-flex min-h-11 items-center text-sm text-accent-rose font-medium hover:underline">
                Bridal Makeup Cost Guide
              </Link>
              <Link href="/blog/what-is-soft-glam-makeup" className="inline-flex min-h-11 items-center text-sm text-accent-rose font-medium hover:underline">
                What Is Soft Glam?
              </Link>
              <Link href="/blog/how-early-should-you-book-your-bridal-makeup-artist" className="inline-flex min-h-11 items-center text-sm text-accent-rose font-medium hover:underline">
                When to Book Your Artist
              </Link>
              <Link href="/blog/how-to-choose-a-makeup-artist-in-lagos" className="inline-flex min-h-11 items-center text-sm text-accent-rose font-medium hover:underline">
                How to Choose the Right Artist
              </Link>
            </div>
          </Reveal>
        </Container>
      </SectionWrapper>

      {faqItems.length > 0 && (
        <SectionWrapper>
          <Container size="narrow">
            <Reveal className="text-center mb-8">
              <h2 className="font-display text-2xl md:text-3xl font-medium text-text-primary">
                {service.name} FAQs
              </h2>
            </Reveal>
            <FAQAccordion items={faqItems} />
          </Container>
        </SectionWrapper>
      )}

      <CTASection
        title="Ready to Book?"
        subtitle={`Secure your ${service.name.toLowerCase()} session today.`}
        location="service_detail"
      />
    </>
  );
}
