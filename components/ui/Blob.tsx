import { cn } from "@/lib/utils";

/** Soft, almost-round blob. Used by FloatingDecor for gentle colour washes. */
export function Blob({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden="true"
      focusable="false"
      className={cn("inline-block h-full w-full fill-current", className)}
    >
      <path d="M0,-78C45,-80 81,-44 79,1C77,45 44,80 -1,78C-46,76 -80,45 -78,0C-76,-45 -46,-77 0,-78Z" />
    </svg>
  );
}
