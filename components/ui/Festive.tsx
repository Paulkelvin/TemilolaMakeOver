"use client";

import { useEffect, useId, useSyncExternalStore } from "react";

/**
 * Christmas lights wrapped around the header logo, the way they get thrown over a
 * tree: one wire with uneven swags and a couple of curls, bulbs at uneven gaps,
 * sizes and angles. Switches on by itself from 1 December to 6 January (the
 * visitor's own date) and vanishes afterwards.
 * Light on purpose: one inline SVG; the twinkle animates opacity only, which the
 * browser runs on the GPU. No filters, no JavaScript timers.
 */
function isFestiveSeason(d = new Date()): boolean {
  const m = d.getMonth(); // 0 = Jan
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

const subscribe = () => () => {};

/** false on the server and during hydration, then the real answer: no mismatch. */
export function useFestive(): boolean {
  return useSyncExternalStore(subscribe, () => isFestiveSeason(), () => false);
}

/** Adds a `festive` class to <html> in season, so CSS (e.g. the scroll bar) can react. */
export function FestiveHtmlClass() {
  const festive = useFestive();
  useEffect(() => {
    document.documentElement.classList.toggle("festive", festive);
    return () => document.documentElement.classList.remove("festive");
  }, [festive]);
  return null;
}

/**
 * A Santa hat that sits on the round top-left edge of the WhatsApp button.
 * In the drawing, 1 unit = 1px and the origin is the point where the hat touches
 * the button; the button's rounded end (radius 24, the button is 48px tall) is a
 * circle centred 24 units straight "below" that point. The white brim is cut from
 * that same circle, so it hugs the edge instead of floating over it. The whole
 * drawing is then rotated to the 10:30 position on the button.
 */
export function SantaHat() {
  if (!useFestive()) return null;
  return (
    <svg
      viewBox="-22 -34 44 44"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute h-11 w-11 overflow-visible"
      style={{
        left: "calc(7px - 22px)",
        top: "calc(7px - 34px)",
        transformOrigin: "22px 34px",
        transform: "rotate(-42deg)",
      }}
    >
      {/* red body, leaning over to the right with a drooping tip */}
      <path
        d="M-14.4 -1.2C-15.4 -15 -8 -24 4 -26.5C11 -28 17 -24.5 19.5 -17.5C17.5 -18.5 14.6 -17.6 13.6 -14.5C12.6 -9 13.4 -4.5 14.4 -1.2Z"
        fill="#d62f35"
      />
      <path d="M-11 -9C-9 -16 -4 -21 3 -23" fill="none" stroke="#ef6a6f" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
      {/* white brim: a band cut from the button's own circle (radius 24 to 30) */}
      <path
        d="M-13.1 3.9A24 24 0 0 1 13.1 3.9L16.3 -1.2A30 30 0 0 0 -16.3 -1.2Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* pom-pom on the drooping tip */}
      <circle cx="19.2" cy="-15.6" r="3.6" fill="#fff" />
    </svg>
  );
}

export function LogoLights({ wire = "#2d4a3a" }: { wire?: string }) {
  const festive = useFestive();
  const uid = useId().replace(/:/g, "");
  if (!festive) return null;

  // The viewBox is the logo's own box (0 0 200 23.75) plus room all round, so the
  // overlay is sized and offset in percentages of the logo and always lines up.
  return (
    <svg
      viewBox="-10 -16 220 56"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute left-[-4.5%] top-[-67%] h-auto w-[109%] overflow-visible"
    >
      <defs>
      <radialGradient id={`${uid}-red`}>
        <stop offset="0" stopColor="#ea3a3a" stopOpacity="0.6" />
        <stop offset="1" stopColor="#ea3a3a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}-gold`}>
        <stop offset="0" stopColor="#ffc531" stopOpacity="0.6" />
        <stop offset="1" stopColor="#ffc531" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}-green`}>
        <stop offset="0" stopColor="#2fa862" stopOpacity="0.6" />
        <stop offset="1" stopColor="#2fa862" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}-blue`}>
        <stop offset="0" stopColor="#3d8bff" stopOpacity="0.6" />
        <stop offset="1" stopColor="#3d8bff" stopOpacity="0" />
      </radialGradient>
      </defs>
      <path d="M-8.0 15.0 C-7.2 12.8 -5.8 5.8 -3.0 2.0 C-0.2 -1.8 4.0 -6.7 9.0 -8.0 C14.0 -9.3 21.0 -5.3 27.0 -6.0 C33.0 -6.7 39.8 -11.7 45.0 -12.0 C50.2 -12.3 55.8 -8.7 58.0 -8.0 C45.0 -21.0 69.0 -21.0 58.0 -8.0 C61.7 -7.8 73.7 -6.0 80.0 -7.0 C86.3 -8.0 89.7 -14.0 96.0 -14.0 C102.3 -14.0 111.8 -6.8 118.0 -7.0 C124.2 -7.2 127.7 -15.2 133.0 -15.0 C138.3 -14.8 143.8 -6.5 150.0 -6.0 C156.2 -5.5 163.3 -11.8 170.0 -12.0 C176.7 -12.2 184.3 -9.5 190.0 -7.0 C195.7 -4.5 201.3 -1.2 204.0 3.0 C206.7 7.2 207.3 13.8 206.0 18.0 C204.7 22.2 200.3 27.0 196.0 28.0 C191.7 29.0 182.7 24.7 180.0 24.0 C168.0 39.0 192.0 39.0 180.0 24.0 C176.7 25.2 166.2 30.7 160.0 31.0 C153.8 31.3 149.0 25.3 143.0 26.0 C137.0 26.7 130.5 34.7 124.0 35.0 C117.5 35.3 110.3 27.8 104.0 28.0 C97.7 28.2 92.3 35.8 86.0 36.0 C79.7 36.2 72.3 29.2 66.0 29.0 C59.7 28.8 54.0 35.2 48.0 35.0 C42.0 34.8 36.0 28.2 30.0 28.0 C24.0 27.8 17.5 34.0 12.0 34.0 C6.5 34.0 0.5 30.8 -3.0 28.0 C-6.5 25.2 -8.0 18.8 -9.0 17.0" fill="none" stroke={wire} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      <g className="xmas-bulb" transform="translate(11.0 -8.3) rotate(27) scale(0.91)" style={{ animationDuration: "1.62s", animationDelay: "-1.33s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-gold)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(34.0 -8.1) rotate(11) scale(0.74)" style={{ animationDuration: "2.11s", animationDelay: "-1.03s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-red)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ea3a3a" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(54.3 -9.6) rotate(6) scale(0.91)" style={{ animationDuration: "2.46s", animationDelay: "-1.56s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-gold)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(74.4 -6.7) rotate(-0) scale(0.86)" style={{ animationDuration: "1.41s", animationDelay: "-0.22s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-blue)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#3d8bff" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(96.0 -14.0) rotate(-12) scale(0.78)" style={{ animationDuration: "2.02s", animationDelay: "-0.08s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-gold)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(118.0 -7.0) rotate(-29) scale(0.80)" style={{ animationDuration: "2.42s", animationDelay: "-0.00s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-red)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ea3a3a" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(133.7 -14.9) rotate(25) scale(0.88)" style={{ animationDuration: "1.49s", animationDelay: "-1.64s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-blue)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#3d8bff" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(156.4 -7.3) rotate(-15) scale(0.70)" style={{ animationDuration: "1.56s", animationDelay: "-1.84s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-red)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ea3a3a" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(170.8 -12.0) rotate(-0) scale(0.84)" style={{ animationDuration: "2.01s", animationDelay: "-2.56s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-blue)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#3d8bff" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(162.5 30.7) rotate(19) scale(0.94)" style={{ animationDuration: "2.60s", animationDelay: "-0.05s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-green)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#2fa862" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(145.2 26.0) rotate(26) scale(0.85)" style={{ animationDuration: "1.45s", animationDelay: "-0.38s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-red)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ea3a3a" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(126.4 34.5) rotate(-26) scale(0.85)" style={{ animationDuration: "1.86s", animationDelay: "-0.19s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-green)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#2fa862" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(109.7 29.4) rotate(7) scale(0.70)" style={{ animationDuration: "1.55s", animationDelay: "-1.53s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-blue)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#3d8bff" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(85.2 36.0) rotate(-19) scale(0.80)" style={{ animationDuration: "1.77s", animationDelay: "-0.59s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-gold)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(62.9 29.4) rotate(12) scale(0.74)" style={{ animationDuration: "2.46s", animationDelay: "-1.57s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-blue)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#3d8bff" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(43.5 33.9) rotate(-21) scale(0.71)" style={{ animationDuration: "1.69s", animationDelay: "-1.83s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-green)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#2fa862" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(26.2 28.6) rotate(17) scale(0.85)" style={{ animationDuration: "2.52s", animationDelay: "-2.54s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-gold)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(10.6 33.9) rotate(-1) scale(0.86)" style={{ animationDuration: "1.74s", animationDelay: "-2.39s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-red)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ea3a3a" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(-4.6 26.3) rotate(-84) scale(0.81)" style={{ animationDuration: "1.74s", animationDelay: "-1.38s" }}>
        <circle cy="8" r="9" fill={`url(#${uid}-gold)`} />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
    </svg>
  );
}

/* ---- Booking confirmation ------------------------------------------------ */

// A fixed list (not random) so the burst is the same every time and never
// differs between server and client. dx/dy are the landing spot in px relative
// to where the burst starts, r is the spin in degrees.
const CONFETTI = [
  { dx: -120, dy: 70, r: 320, c: "#d62f35", w: 7, h: 11, d: 0 },
  { dx: -92, dy: 110, r: -260, c: "#ffc531", w: 6, h: 6, d: 0.04 },
  { dx: -64, dy: 150, r: 410, c: "#2fa862", w: 7, h: 10, d: 0.08 },
  { dx: -40, dy: 90, r: -300, c: "#fff", w: 6, h: 9, d: 0.02 },
  { dx: -18, dy: 170, r: 280, c: "#e8806a", w: 6, h: 6, d: 0.1 },
  { dx: 6, dy: 100, r: -380, c: "#d62f35", w: 7, h: 10, d: 0.06 },
  { dx: 30, dy: 160, r: 300, c: "#2fa862", w: 6, h: 9, d: 0.12 },
  { dx: 52, dy: 80, r: -340, c: "#ffc531", w: 7, h: 7, d: 0.03 },
  { dx: 78, dy: 140, r: 360, c: "#3d8bff", w: 6, h: 10, d: 0.09 },
  { dx: 104, dy: 100, r: -270, c: "#d62f35", w: 7, h: 9, d: 0.05 },
  { dx: 130, dy: 60, r: 330, c: "#fff", w: 6, h: 8, d: 0.01 },
  { dx: -140, dy: 130, r: -420, c: "#2fa862", w: 6, h: 8, d: 0.14 },
  { dx: 146, dy: 125, r: 390, c: "#e8806a", w: 7, h: 7, d: 0.11 },
  { dx: -108, dy: 40, r: 250, c: "#3d8bff", w: 6, h: 9, d: 0.07 },
  { dx: 116, dy: 30, r: -290, c: "#ffc531", w: 6, h: 6, d: 0.13 },
  { dx: -4, dy: 60, r: 340, c: "#2fa862", w: 5, h: 8, d: 0.15 },
];

/** One short burst of festive confetti from the top centre of its parent (which must be `relative`). */
export function FestiveConfetti() {
  if (!useFestive()) return null;
  return (
    <div aria-hidden="true" className="xmas-confetti pointer-events-none absolute inset-x-0 top-6 h-0 flex justify-center">
      {CONFETTI.map((p, i) => (
        <span
          key={i}
          className="xmas-confetti-piece absolute top-0 block rounded-[1px]"
          style={
            {
              width: p.w,
              height: p.h,
              background: p.c,
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
              "--r": `${p.r}deg`,
              animationDelay: `${p.d}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** One warm line for the confirmation screen. */
export function FestiveGreeting({ className }: { className?: string }) {
  if (!useFestive()) return null;
  return (
    <p className={className ?? "mt-3 text-sm font-medium text-accent-rose"}>
      Merry Christmas! We can&apos;t wait to glam you up.
    </p>
  );
}
