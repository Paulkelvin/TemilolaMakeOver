"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Blob } from "@/components/ui/Blob";

/**
 * Drifting sparkles and petals. Everything is laid out from one table so the
 * decoration stays coordinated:
 *  - only the three brand colours (coral, gold, emerald)
 *  - positions are percentages of the section, kept to the gaps and edges
 *    so they never sit on top of text
 *  - one motion scale: 10-14px drift, 5-8s loops, staggered start times

 */
type Kind = "blob";
type Tone = "coral" | "gold" | "emerald";

interface Item {
  kind: Kind;
  tone: Tone;
  x: number; // % from left
  y: number; // % from top
  size: number; // px
  drift: number; // px, vertical travel
  dur: number; // s
  delay: number; // s
  rot?: number; // deg, resting rotation
  desk?: boolean; // hidden on phones (shows from 768px)
  wide?: boolean; // only in the two-column layout (shows from 1024px)
}

const TONE: Record<Tone, string> = {
  coral: "text-[#e8806a]",
  gold: "text-accent-gold",
  emerald: "text-accent-emerald",
};

const PRESETS: Record<"hero" | "band" | "page", Item[]> = {
  // Calm on purpose: two soft, nearly round colour washes per section and
  // nothing else. No stars, petals or small dots.
  hero: [
    { kind: "blob", tone: "coral", x: -16, y: -8, size: 240, drift: 12, dur: 14, delay: 0 },
    { kind: "blob", tone: "gold", x: 74, y: 42, size: 200, drift: 12, dur: 16, delay: 2 },
  ],
  band: [
    { kind: "blob", tone: "gold", x: -10, y: 10, size: 180, drift: 12, dur: 15, delay: 0 },
    { kind: "blob", tone: "coral", x: 80, y: 40, size: 160, drift: 12, dur: 14, delay: 1.5 },
  ],
  page: [
    { kind: "blob", tone: "coral", x: -12, y: -10, size: 180, drift: 12, dur: 14, delay: 0 },
    { kind: "blob", tone: "gold", x: 82, y: 45, size: 150, drift: 12, dur: 16, delay: 2 },
  ],
};

export function FloatingDecor({
  preset = "hero",
  className,
}: {
  preset?: keyof typeof PRESETS;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 z-0 overflow-hidden", className)}
    >
      {PRESETS[preset].map((it, i) => (
        <motion.span
          key={i}
          className={cn(
            "absolute block leading-none",
            TONE[it.tone],
            it.desk && "hidden md:block",
            it.wide && "hidden lg:block"
          )}
          style={{
            left: `${it.x}%`,
            top: `${it.y}%`,
            width: it.size,
            height: it.size,
            rotate: it.rot ?? 0,
          }}
          animate={
            reduced ? undefined : { y: [0, -it.drift, 0], x: [0, it.drift / 2, 0] }
          }
          transition={{ duration: it.dur, delay: it.delay, repeat: Infinity, ease: "easeInOut" }}
        >
          <Blob className="opacity-[0.14]" />
        </motion.span>
      ))}
    </div>
  );
}
