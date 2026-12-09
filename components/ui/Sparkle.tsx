import { cn } from "@/lib/utils";

/** Four-point sparkle star. Colour comes from `currentColor`, so set it with a text-* class. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("inline-block h-[1em] w-[1em] fill-current", className)}
    >
      <path d="M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z" />
    </svg>
  );
}

/** Teardrop petal. Used by FloatingDecor. */
export function Petal({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("inline-block h-[1em] w-[1em] fill-current", className)}
    >
      <path d="M12 0C20 8 20 18 12 24C4 18 4 8 12 0Z" />
    </svg>
  );
}

/** Soft organic blob. Used by FloatingDecor for large, gentle colour washes. */
export function Blob({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden="true"
      focusable="false"
      className={cn("inline-block h-full w-full fill-current", className)}
    >
      <path d="M39.9,-65.8C51.8,-58.5,61.4,-47.8,68.6,-35.4C75.8,-23,80.5,-8.9,79.4,4.8C78.2,18.5,71.1,31.7,61.5,42.2C51.9,52.7,39.8,60.5,26.7,65.3C13.6,70.1,-0.5,71.9,-14.9,69.4C-29.3,66.9,-44,60.1,-54.6,49.6C-65.2,39.1,-71.7,24.9,-74.3,9.8C-76.9,-5.3,-75.6,-21.3,-68.1,-33.7C-60.6,-46.1,-46.9,-54.9,-33.3,-61.6C-19.7,-68.3,-6.2,-72.9,3.3,-77.7C12.8,-82.5,28,-73.1,39.9,-65.8Z" />
    </svg>
  );
}
