"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

// One float distance for every floating piece in the collage, so the motion
// reads as a single coordinated system (the old 4px bob was too small to see).
const FLOAT_PX = 12;

export interface CollageImage {
  src: string;
  alt: string;
}

interface ImageCollageProps {
  main: CollageImage;
  secondary: CollageImage;
  tertiary?: CollageImage;
  badges?: { label: string; variant?: "outline" | "rose" | "gold" }[];
  className?: string;
  priority?: boolean;
}

export function ImageCollage({
  main,
  secondary,
  tertiary,
  badges = [],
  className,
  priority = false,
}: ImageCollageProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={cn("relative", className)}
      // Start at 0.01, not 0: the browser ignores fully transparent images when it
      // measures when the page looks loaded, which delayed the hero photo by the whole fade.
      initial={reduced ? false : { opacity: 0.01, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,rgba(232,128,106,0.20),rgba(200,164,93,0.08)_55%,transparent_75%)]" />

      <div className="relative corner-accent">
        <div className="relative aspect-[5/6] md:aspect-[4/5] rounded-3xl overflow-hidden shadow-image border border-border">
          <Image
            src={main.src}
            alt={main.alt}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 hover:scale-[1.02]"
          />
        </div>

        <div
          className="float-y absolute -bottom-4 -left-4 w-28 h-36 md:-bottom-6 md:-left-6 md:w-40 md:h-48 rounded-2xl overflow-hidden shadow-image border-2 border-white hidden sm:block"
          style={{ "--float-d": `${FLOAT_PX}px`, "--float-t": "6s" } as React.CSSProperties}
        >
          <Image
            src={secondary.src}
            alt={secondary.alt}
            fill
            sizes="180px"
            className="object-cover transition-transform duration-700 hover:scale-105"
          />
        </div>

        {tertiary && (
          <div
            className="float-y float-y-reverse absolute top-8 -right-4 w-24 h-28 md:w-28 md:h-32 rounded-xl overflow-hidden shadow-card border border-border hidden md:block"
            style={{ "--float-d": `${FLOAT_PX}px`, "--float-t": "7s" } as React.CSSProperties}
          >
            <Image
              src={tertiary.src}
              alt={tertiary.alt}
              fill
              sizes="120px"
              className="object-cover"
            />
          </div>
        )}

        {badges.length > 0 && (
          <>
            <div className="absolute top-[34%] -left-3 md:-left-5 flex flex-col items-start gap-2">
              {badges.slice(0, 2).map((b) => (
                <Badge key={b.label} variant={b.variant ?? "outline"}>
                  {b.label}
                </Badge>
              ))}
            </div>
            {badges.length > 2 && (
              <div className="absolute bottom-16 -right-2 md:right-4 hidden md:flex flex-col gap-2">
                {badges.slice(2).map((b) => (
                  <Badge key={b.label} variant={b.variant ?? "rose"}>
                    {b.label}
                  </Badge>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
