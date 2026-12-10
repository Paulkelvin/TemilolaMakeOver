import { cn } from "@/lib/utils";
import { BeautyAccents, type AccentSpec } from "./BeautyAccents";

interface BackgroundDecorProps {
  className?: string;
  variant?: "cream" | "blush" | "dark";
}

export function BackgroundDecor({
  className,
  variant = "cream",
}: BackgroundDecorProps) {
  const bg =
    variant === "dark"
      ? "bg-luxury-dark"
      : variant === "blush"
        ? "bg-bg-blush"
        : "bg-bg-cream";

  return (
    <div className={cn("absolute inset-0 overflow-hidden pointer-events-none rounded-[inherit]", bg, className)}>
      <div className="orb orb-rose w-72 h-72 -top-20 -right-20 opacity-60" />
      <div className="orb orb-gold w-56 h-56 bottom-20 -left-16 opacity-40" />
      <div className="orb orb-blush w-96 h-96 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-30" />
    </div>
  );
}

export function SectionWrapper({
  children,
  className,
  id,
  variant = "cream",
  decor = true,
  accents,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  variant?: "cream" | "blush" | "dark";
  decor?: boolean;
  /** Soft product-texture accents (foundation, gloss, powder) behind the content. */
  accents?: AccentSpec[];
}) {
  const bgClass =
    variant === "dark"
      ? "bg-luxury-dark text-white"
      : variant === "blush"
        ? "bg-bg-blush"
        : "bg-bg-cream";

  // Tinted sections overlap the one above by one curve-radius and round their
  // top corners, so the previous section's colour shows in the gap. The
  // padding grows by the same amount so content does not move.
  const curve =
    variant === "cream"
      ? "py-16 md:py-24 lg:py-28"
      : "-mt-8 rounded-t-[2rem] pt-24 pb-16 md:-mt-12 md:rounded-t-[3.5rem] md:pt-36 md:pb-24 lg:pt-40 lg:pb-28";

  return (
    <section id={id} className={cn("relative", curve, bgClass, className)}>
      {decor && <BackgroundDecor variant={variant} />}
      {accents && <BeautyAccents accents={accents} />}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
