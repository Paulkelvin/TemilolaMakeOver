"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkle, Petal, Blob } from "@/components/ui/Sparkle";

/**
 * Drifting sparkles and petals. Everything is laid out from one table so the
 * decoration stays coordinated:
 *  - only the three brand colours (coral, gold, emerald)
 *  - positions are percentages of the section, kept to the gaps and edges
 *    so they never sit on top of text
 *  - one motion scale: 10-14px drift, 5-8s loops, staggered start times
 *  - items marked `desk` only show from tablet width up, to keep phones calm
 */
type Kind = "sparkle" | "petal" | "dot" | "blob";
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
  // Sizes are deliberately bold: these must read on a phone, not just a desktop.
  hero: [
    // soft colour washes behind everything
    { kind: "blob", tone: "coral", x: -14, y: -6, size: 260, drift: 16, dur: 12, delay: 0, rot: 20 },
    { kind: "blob", tone: "gold", x: 70, y: 40, size: 220, drift: 14, dur: 14, delay: 2, rot: -30 },
    { kind: "blob", tone: "emerald", x: 40, y: 80, size: 200, drift: 14, dur: 13, delay: 1, rot: 50, desk: true },
    // phones + up
    { kind: "sparkle", tone: "gold", x: 86, y: 14, size: 30, drift: 12, dur: 5, delay: 0 },
    { kind: "sparkle", tone: "coral", x: 88, y: 33, size: 24, drift: 10, dur: 6, delay: 0.5 },
    { kind: "petal", tone: "coral", x: 4, y: 40, size: 34, drift: 12, dur: 7, delay: 1, rot: -25 },
    { kind: "sparkle", tone: "gold", x: 4, y: 18, size: 22, drift: 10, dur: 6, delay: 1.5, desk: true },
    { kind: "petal", tone: "emerald", x: 84, y: 58, size: 28, drift: 14, dur: 8, delay: 2, rot: 30 },
    { kind: "dot", tone: "gold", x: 74, y: 22, size: 10, drift: 10, dur: 5, delay: 0.8 },
    { kind: "dot", tone: "coral", x: 14, y: 30, size: 9, drift: 10, dur: 6, delay: 2.2 },
    // two-column layouts only
    { kind: "sparkle", tone: "gold", x: 47, y: 14, size: 28, drift: 12, dur: 5, delay: 0, wide: true },
    { kind: "petal", tone: "emerald", x: 49, y: 86, size: 26, drift: 14, dur: 8, delay: 2, rot: 30, wide: true },
    { kind: "dot", tone: "gold", x: 44, y: 46, size: 10, drift: 10, dur: 5, delay: 0.8, wide: true },
  ],
  band: [
    { kind: "blob", tone: "gold", x: -10, y: 10, size: 200, drift: 14, dur: 13, delay: 0, rot: 10 },
    { kind: "blob", tone: "coral", x: 78, y: 40, size: 180, drift: 14, dur: 12, delay: 1.5, rot: -40 },
    { kind: "sparkle", tone: "gold", x: 8, y: 22, size: 28, drift: 12, dur: 5, delay: 0 },
    { kind: "sparkle", tone: "coral", x: 90, y: 70, size: 24, drift: 12, dur: 6, delay: 1 },
    { kind: "petal", tone: "coral", x: 88, y: 12, size: 30, drift: 12, dur: 7, delay: 0.5, rot: 20 },
    { kind: "petal", tone: "gold", x: 5, y: 76, size: 26, drift: 14, dur: 8, delay: 2, rot: -30 },
    { kind: "dot", tone: "gold", x: 18, y: 50, size: 9, drift: 10, dur: 5, delay: 1.5 },
    { kind: "dot", tone: "coral", x: 80, y: 40, size: 9, drift: 10, dur: 6, delay: 2.5, desk: true },
  ],
  page: [
    { kind: "blob", tone: "coral", x: -12, y: -10, size: 200, drift: 14, dur: 12, delay: 0, rot: 15 },
    { kind: "blob", tone: "gold", x: 78, y: 45, size: 170, drift: 14, dur: 13, delay: 2, rot: -25 },
    { kind: "sparkle", tone: "gold", x: 9, y: 30, size: 26, drift: 12, dur: 5, delay: 0 },
    { kind: "sparkle", tone: "coral", x: 90, y: 62, size: 22, drift: 10, dur: 6, delay: 1 },
    { kind: "petal", tone: "emerald", x: 87, y: 14, size: 28, drift: 12, dur: 7, delay: 0.5, rot: 25 },
    { kind: "petal", tone: "coral", x: 6, y: 74, size: 26, drift: 12, dur: 8, delay: 1.5, rot: -20 },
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
              : it.kind === "blob"
                ? { y: [0, -it.drift, 0], x: [0, it.drift / 2, 0], rotate: [(it.rot ?? 0) - 8, (it.rot ?? 0) + 8, (it.rot ?? 0) - 8] }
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
          {it.kind === "blob" && <Blob className="opacity-[0.16]" />}
        </motion.span>
      ))}
    </div>
  );
}
