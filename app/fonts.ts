import localFont from "next/font/local";

// Self-hosted copies of Cormorant Garamond and Plus Jakarta Sans (latin subset,
// same files Google serves). Loading them from the repo means a build never has
// to download fonts from Google, which twice made preview builds fail.
export const cormorant = localFont({
  src: "./fonts/cormorant-garamond-latin.woff2",
  variable: "--font-cormorant",
  weight: "400 700",
  display: "swap",
});

export const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  variable: "--font-jakarta",
  weight: "400 700",
  display: "swap",
});
