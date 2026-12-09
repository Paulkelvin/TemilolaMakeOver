"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/**
 * Seasonal touches. They appear on their own from 1 December to 6 January
 * (the visitor's own date) and disappear afterwards, so nothing has to be
 * removed by hand. Everything is static: no animation, no filters.
 */
function isFestiveSeason(d = new Date()): boolean {
  const m = d.getMonth(); // 0 = Jan
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

const subscribe = () => () => {};
function useFestive() {
  // false on the server and during hydration, then the real answer: no mismatch.
  return useSyncExternalStore(subscribe, () => isFestiveSeason(), () => false);
}

/** A small holly sprig: two leaves and three berries. Leaves follow the text colour. */
export function HollySprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 20" aria-hidden="true" focusable="false" className={cn("inline-block h-4 w-auto", className)}>
      <path d="M16 11C12 3 4 3 1 6c3 6 9 8 15 5Z" fill="currentColor" />
      <path d="M16 11c4-8 12-8 15-5-3 6-9 8-15 5Z" fill="currentColor" opacity="0.85" />
      <circle cx="16" cy="13" r="2.6" fill="#c9553c" />
      <circle cx="12.6" cy="15.4" r="2.1" fill="#d9654a" />
      <circle cx="19.4" cy="15.4" r="2.1" fill="#b8402b" />
    </svg>
  );
}

/** Small pill that sits next to the hero eyebrow. */
export function FestiveBadge({ className }: { className?: string }) {
  if (!useFestive()) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-accent-rose/20 bg-accent-rose/5 px-3 py-1 text-xs font-medium tracking-wide text-accent-rose",
        className
      )}
    >
      <HollySprig className="h-3 text-accent-emerald" />
      Merry Christmas
    </span>
  );
}

/** One quiet line for the footer. */
export function FestiveFooterNote() {
  if (!useFestive()) return null;
  return (
    <p className="mb-6 flex items-center justify-center gap-2 text-center text-xs tracking-wide text-white/60">
      <HollySprig className="h-3.5 text-emerald-300/80" />
      Wishing you a joyful, radiant festive season.
      <HollySprig className="h-3.5 -scale-x-100 text-emerald-300/80" />
    </p>
  );
}
