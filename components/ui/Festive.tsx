"use client";

import { useSyncExternalStore } from "react";

/**
 * Christmas lights for the header logo. They switch on by themselves from
 * 1 December to 6 January (the visitor's own date) and vanish afterwards.
 * Light on purpose: one inline SVG, and the twinkle animates opacity only,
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
      viewBox="0 0 200 28"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute left-0 top-full -mt-[1px] h-auto w-full overflow-visible"
    >
      <defs>
      <radialGradient id="xmas-glow-red">
        <stop offset="0" stopColor="#ea3a3a" stopOpacity="0.6" />
        <stop offset="1" stopColor="#ea3a3a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="xmas-glow-gold">
        <stop offset="0" stopColor="#ffc531" stopOpacity="0.6" />
        <stop offset="1" stopColor="#ffc531" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="xmas-glow-green">
        <stop offset="0" stopColor="#2fa862" stopOpacity="0.6" />
        <stop offset="1" stopColor="#2fa862" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="xmas-glow-blue">
        <stop offset="0" stopColor="#3d8bff" stopOpacity="0.6" />
        <stop offset="1" stopColor="#3d8bff" stopOpacity="0" />
      </radialGradient>
      </defs>
      <path d="M0 2 Q 12.5 10 25 2 Q 37.5 10 50 2 Q 62.5 10 75 2 Q 87.5 10 100 2 Q 112.5 10 125 2 Q 137.5 10 150 2 Q 162.5 10 175 2 Q 187.5 10 200 2" fill="none" stroke="#2d4a3a" strokeWidth="1" strokeLinecap="round" />
      <g className="xmas-bulb" transform="translate(12.5 6)" style={{ animationDelay: "-0.00s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-red)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ea3a3a" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(37.5 6)" style={{ animationDelay: "-0.37s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-gold)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(62.5 6)" style={{ animationDelay: "-0.74s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-green)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#2fa862" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(87.5 6)" style={{ animationDelay: "-1.11s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-blue)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#3d8bff" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(112.5 6)" style={{ animationDelay: "-1.48s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-red)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ea3a3a" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(137.5 6)" style={{ animationDelay: "-0.05s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-gold)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#ffc531" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(162.5 6)" style={{ animationDelay: "-0.42s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-green)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#2fa862" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
      <g className="xmas-bulb" transform="translate(187.5 6)" style={{ animationDelay: "-0.79s" }}>
        <circle cy="8" r="9" fill="url(#xmas-glow-blue)" />
        <path d="M-1.9 0.4L1.9 0.4C5.3 3.4 5.2 9.2 0 12.6C-5.2 9.2 -5.3 3.4 -1.9 0.4Z" fill="#3d8bff" />
        <ellipse cx="-1.7" cy="5" rx="0.9" ry="1.9" fill="#fff" opacity="0.65" />
        <rect x="-1.9" y="-1.4" width="3.8" height="2.4" rx="0.6" fill="#2d4a3a" />
      </g>
    </svg>
  );
}
