export const siteConfig = {
  brand: "Gleam by Temi",
  brandName: "Gleam by Temi",
  artistName: "Temilola",
  shortBrand: "Gleam",
  whatsappNumber: "2347058596531",
  tagline: "Makeup That Makes You Feel Effortlessly Confident",
  description:
    "Book a professional makeup artist in Lagos for soft glam, event, and bridal makeup. Home service available. View real client looks, packages, and check availability for your date.",
  usp: [
    "Soft glam specialist",
    "Bridal & traditional wedding experience",
    "Home service across Lagos",
    "Skin-prep focused, camera-ready finish",
    "Calm, punctual service for every event",
  ],
  // Stripped of any trailing slash — Vercel's NEXT_PUBLIC_SITE_URL is
  // sometimes configured with one, which silently double-slashes every
  // consumer that does `${siteConfig.url}/path` (sitemap, canonical tags,
  // JSON-LD, robots.txt).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.gleambytemi.com").replace(/\/+$/, ""),
  location: "Lagos, Nigeria",
  serviceArea: "Lagos & nearby areas (Ikeja, Lekki, Victoria Island, Mainland)",
  phone: "+234 705 859 6531",
  phoneRaw: "+2347058596531",
  whatsapp: "2347058596531",
  email: "shyllontemilola@gmail.com",
  instagram: "https://www.instagram.com/gleambytemi_/",
  instagramHandle: "@gleambytemi_",
  tiktok: "https://www.tiktok.com/@gleambytemi",
  tiktokHandle: "@gleambytemi",
  facebook: "https://www.facebook.com/gleambytemi",
  googleProfile: "https://g.page/r/CVGMmYXansszEBM",
  googleReview: "https://g.page/r/CVGMmYXansszEBM/review",
  hours: "Mon–Sat: 8:00 AM – 8:00 PM",
  currency: "NGN",
  depositNote: "50% deposit required to secure your date",
  pricingDisclaimer:
    "Final pricing may depend on location, date, number of faces, and travel requirements.",
} as const;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/book", label: "Book" },
] as const;
