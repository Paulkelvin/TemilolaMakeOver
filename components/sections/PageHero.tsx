import { Reveal } from "@/components/ui/Reveal";
import { BackgroundDecor } from "@/components/ui/BackgroundDecor";
import { FloatingDecor } from "@/components/ui/FloatingDecor";
import { Sparkle } from "@/components/ui/Sparkle";
import { HighlightLastWord } from "@/components/ui/Highlight";

interface PageHeroProps {
  label?: string;
  title: string;
  subtitle?: string;
}

export function PageHero({ label, title, subtitle }: PageHeroProps) {
  return (
    <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 bg-bg-cream overflow-hidden">
      <BackgroundDecor />
      <FloatingDecor preset="page" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 md:px-6 text-center">
        <Reveal>
          {label && (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-emerald mb-4">
              <span className="inline-flex items-center gap-2">
                <Sparkle className="h-[1.5em] w-[1.5em] text-accent-gold" />
                {label}
                <Sparkle className="h-[1.5em] w-[1.5em] text-accent-gold" />
              </span>
            </p>
          )}
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-medium text-text-primary leading-tight">
            <HighlightLastWord text={title} />
          </h1>
          {subtitle && (
            <p className="mt-6 text-base md:text-lg text-text-muted max-w-2xl mx-auto leading-relaxed">
              {subtitle}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
