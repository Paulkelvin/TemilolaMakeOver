import { cn } from "@/lib/utils";

/**
 * Real-looking product textures (a foundation smear, a lip gloss swipe, loose
 * powder) layered very softly behind headings and image corners.
 *
 * Built to stay light:
 *  - three small WebP files (about 100 KB in total, shared and cached everywhere),
 *    loaded lazily and only from tablet width up (phones never download them);
 *  - the "float on scroll" is a CSS scroll-driven animation (see globals.css), so it
 *    runs on the GPU with no JavaScript, and it simply stays still where the browser
 *    does not support it or when the visitor prefers reduced motion;
 *  - absolutely positioned and clipped, so they cannot shift the layout.
 */
export type AccentKind = "foundation" | "gloss" | "powder";

const SRC: Record<AccentKind, { src: string; w: number; h: number }> = {
  foundation: { src: "/textures/foundation-honey.webp", w: 900, h: 450 },
  gloss: { src: "/textures/lip-gloss.webp", w: 900, h: 386 },
  powder: { src: "/textures/loose-powder.webp", w: 600, h: 450 },
};

export interface AccentSpec {
  kind: AccentKind;
  /** Tailwind positioning/size classes, e.g. "left-[-3%] top-[4%] w-[380px]". */
  className: string;
  /** Resting rotation in degrees. */
  rotate?: number;
  flip?: boolean;
  /** 0 to 1. Keep these low: they are accents, not content. */
  opacity?: number;
  /** How far (px) it drifts up and down as it crosses the screen. */
  shift?: number;
}

export function BeautyAccents({ accents, className }: { accents: AccentSpec[]; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 hidden overflow-clip md:block", className)}>
      {accents.map((a, i) => {
        const t = SRC[a.kind];
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={t.src}
            width={t.w}
            height={t.h}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className={cn("beauty-accent absolute h-auto select-none", a.className)}
            style={
              {
                "--r": `${a.rotate ?? 0}deg`,
                "--sx": a.flip ? -1 : 1,
                "--o": a.opacity ?? 0.5,
                "--py": `${a.shift ?? 36}px`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
