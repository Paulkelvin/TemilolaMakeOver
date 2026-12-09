"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkle, Petal } from "@/components/ui/Sparkle";

/**
 * Drifting sparkles and petals. Everything is laid out from one table so the
 * decoration stays coordinated:
 *  - only the three brand colours (coral, gold, emerald)
 *  - positions are percentages of the section, kept to the gaps and edges
 *    so they never sit on top of text
 *  - one motion scale: 10-14px drift, 5-8s loops, staggered start times
 *  - items marked `desk` only show from tablet width up, to keep phones calm
 */
type Kind = "sparkle" | "petal" | "dot";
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
  hero: [
    { kind: "sparkle", tone: "gold", x: 47, y: 14, size: 22, drift: 12, dur: 5, delay: 0, wide: true },
    { kind: "petal", tone: "coral", x: 4, y: 82, size: 26, drift: 12, dur: 7, delay: 1, rot: -25 },
    { kind: "sparkle", tone: "coral", x: 92, y: 60, size: 16, drift: 10, dur: 6, delay: 0.5 },
    { kind: "petal", tone: "emerald", x: 49, y: 86, size: 20, drift: 14, dur: 8, delay: 2, rot: 30, wide: true },
    { kind: "sparkle", tone: "gold", x: 3, y: 12, size: 14, drift: 10, dur: 6, delay: 1.5, desk: true },
    { kind: "dot", tone: "gold", x: 44, y: 46, size: 8, drift: 10, dur: 5, delay: 0.8, wide: true },
    { kind: "dot", tone: "coral", x: 96, y: 18, size: 7, drift: 10, dur: 6, delay: 2.2, desk: true },
  ],
  band: [
    { kind: "sparkle", tone: "gold", x: 8, y: 22, size: 22, drift: 12, dur: 5, delay: 0 },
    { kind: "sparkle", tone: "coral", x: 91, y: 70, size: 18, drift: 12, dur: 6, delay: 1 },
    { kind: "petal", tone: "coral", x: 90, y: 16, size: 24, drift: 12, dur: 7, delay: 0.5, rot: 20 },
    { kind: "petal", tone: "gold", x: 5, y: 78, size: 20, drift: 14, dur: 8, delay: 2, rot: -30, desk: true },
    { kind: "dot", tone: "gold", x: 18, y: 50, size: 7, drift: 10, dur: 5, delay: 1.5, desk: true },
    { kind: "dot", tone: "coral", x: 80, y: 40, size: 7, drift: 10, dur: 6, delay: 2.5, desk: true },
  ],
  page: [
    { kind: "sparkle", tone: "gold", x: 10, y: 30, size: 20, drift: 12, dur: 5, delay: 0 },
    { kind: "sparkle", tone: "coral", x: 90, y: 62, size: 16, drift: 10, dur: 6, delay: 1 },
    { kind: "petal", tone: "emerald", x: 88, y: 18, size: 22, drift: 12, dur: 7, delay: 0.5, rot: 25, desk: true },
    { kind: "petal", tone: "coral", x: 6, y: 78, size: 20, drift: 12, dur: 8, delay: 1.5, rot: -20, desk: true },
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
            reduced
              ? undefined
              : it.kind === "dot"
                ? { y: [0, -it.drift, 0], opacity: [0.35, 0.9, 0.35] }
                : {
                    y: [0, -it.drift, 0],
                    rotate: [(it.rot ?? 0) - 6, (it.rot ?? 0) + 6, (it.rot ?? 0) - 6],
                    opacity: [0.7, 1, 0.7],
                  }
          }
          transition={{ duration: it.dur, delay: it.delay, repeat: Infinity, ease: "easeInOut" }}
        >
          {it.kind === "sparkle" && <Sparkle className="h-full w-full" />}
          {it.kind === "petal" && <Petal className="h-full w-full opacity-80" />}
          {it.kind === "dot" && <span className="block h-full w-full rounded-full bg-current" />}
        </motion.span>
      ))}
    </div>
  );
}
