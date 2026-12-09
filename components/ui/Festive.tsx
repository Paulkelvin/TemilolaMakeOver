"use client";

import { useSyncExternalStore } from "react";

/**
 * Christmas lights for the header logo. They switch on by themselves from
 * 1 December to 6 January (the visitor's own date) and vanish afterwards.
 * Light on purpose: one tiny inline SVG, and the twinkle animates opacity only,
 * which the browser runs on the GPU. No filters, no JavaScript timers.
 */
function isFestiveSeason(d = new Date()): boolean {
  const m = d.getMonth(); // 0 = Jan
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

const subscribe = () => () => {};

export function LogoLights() {
  // false on the server and during hydration, then the real answer: no mismatch.
  const festive = useSyncExternalStore(subscribe, () => isFestiveSeason(), () => false);
  if (!festive) return null;

  return (
    <svg
      viewBox="0 0 200 12"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute left-0 top-full -mt-1 h-auto w-full"
    >
      <path d="M0 3 Q 12.5 9 25 3 Q 37.5 9 50 3 Q 62.5 9 75 3 Q 87.5 9 100 3 Q 112.5 9 125 3 Q 137.5 9 150 3 Q 162.5 9 175 3 Q 187.5 9 200 3" fill="none" stroke="#7a6a5f" strokeOpacity="0.55" strokeWidth="0.6" />
      <g>
        <g className="xmas-bulb" style={{ animationDelay: "-0.00s" }}>
          <circle cx="12.5" cy="8" r="4.2" fill="#e8806a" opacity="0.28" />
          <circle cx="12.5" cy="7.6" r="2.1" fill="#e8806a" />
        </g>
        <g className="xmas-bulb" style={{ animationDelay: "-0.45s" }}>
          <circle cx="37.5" cy="8" r="4.2" fill="#f2c75c" opacity="0.28" />
          <circle cx="37.5" cy="7.6" r="2.1" fill="#f2c75c" />
        </g>
        <g className="xmas-bulb" style={{ animationDelay: "-0.90s" }}>
          <circle cx="62.5" cy="8" r="4.2" fill="#3f9b72" opacity="0.28" />
          <circle cx="62.5" cy="7.6" r="2.1" fill="#3f9b72" />
        </g>
        <g className="xmas-bulb" style={{ animationDelay: "-1.35s" }}>
          <circle cx="87.5" cy="8" r="4.2" fill="#f2a65a" opacity="0.28" />
          <circle cx="87.5" cy="7.6" r="2.1" fill="#f2a65a" />
        </g>
        <g className="xmas-bulb" style={{ animationDelay: "-0.00s" }}>
          <circle cx="112.5" cy="8" r="4.2" fill="#e8806a" opacity="0.28" />
          <circle cx="112.5" cy="7.6" r="2.1" fill="#e8806a" />
        </g>
        <g className="xmas-bulb" style={{ animationDelay: "-0.45s" }}>
          <circle cx="137.5" cy="8" r="4.2" fill="#f2c75c" opacity="0.28" />
          <circle cx="137.5" cy="7.6" r="2.1" fill="#f2c75c" />
        </g>
        <g className="xmas-bulb" style={{ animationDelay: "-0.90s" }}>
          <circle cx="162.5" cy="8" r="4.2" fill="#3f9b72" opacity="0.28" />
          <circle cx="162.5" cy="7.6" r="2.1" fill="#3f9b72" />
        </g>
        <g className="xmas-bulb" style={{ animationDelay: "-1.35s" }}>
          <circle cx="187.5" cy="8" r="4.2" fill="#f2a65a" opacity="0.28" />
          <circle cx="187.5" cy="7.6" r="2.1" fill="#f2a65a" />
        </g>
      </g>
    </svg>
  );
}
