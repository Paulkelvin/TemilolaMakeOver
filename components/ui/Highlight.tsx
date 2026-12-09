"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface HighlightProps {
  children: React.ReactNode;
  /** "light" = coral underline for light backgrounds, "dark" = gold for dark ones. */
  tone?: "light" | "dark";
  className?: string;
}

/** Hand-drawn wavy underline that draws itself in when scrolled into view. */
export function Highlight({ children, tone = "light", className }: HighlightProps) {
  const reduced = useReducedMotion();
  const stroke = tone === "dark" ? "var(--accent-gold)" : "#e8806a";

  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 100 12"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-[0.18em] left-0 z-0 h-[0.32em] w-full overflow-visible"
      >
        <motion.path
          d="M2 7 Q 14 1 26 6 T 50 6 T 74 6 T 98 5"
          fill="none"
          stroke={stroke}
          strokeWidth={4}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={reduced ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 0.85 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </span>
  );
}

/** Underlines the last word of a title without changing its text. */
export function HighlightLastWord({
  text,
  tone = "light",
}: {
  text: string;
  tone?: "light" | "dark";
}) {
  const trimmed = text.trimEnd();
  const i = trimmed.lastIndexOf(" ");
  if (i === -1) return <Highlight tone={tone}>{trimmed}</Highlight>;
  return (
    <>
      {trimmed.slice(0, i + 1)}
      <Highlight tone={tone}>{trimmed.slice(i + 1)}</Highlight>
    </>
  );
}
