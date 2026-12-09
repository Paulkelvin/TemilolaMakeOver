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
