/**
 * Website copy — single source for UX text.
 * CMS-ready: replace with Sanity document fields later.
 */

import { siteConfig } from "@/lib/site-config";

const location = siteConfig.location.split(",")[0]; // Lagos

export const seoCopy = {
  home: {
    title: `${siteConfig.brand} | Makeup Artist in ${location}`,
    description: `Book a professional makeup artist in ${location} for soft glam, event, and bridal makeup. Home service available. View real client looks, packages, and check availability for your date.`,
  },
  services: {
    title: `Makeup Services in ${location}`,
    description: `Soft glam, event makeup, bridal makeup, traditional glam, photoshoot glam, and home service in ${location}. See what's included and book your session.`,
  },
  portfolio: {
    title: `Makeup Portfolio & Client Looks`,
    description: `Browse soft glam, event, bridal, traditional, and photoshoot makeup by Temilola at Gleam by Temi — professional makeup artist in ${location}.`,
  },
  pricing: {
    title: `Makeup Artist Prices in ${location} | Bridal & Soft Glam`,
    description: `Makeup artist prices in ${location}. See bridal, soft glam and event packages, a flat ₦30,000 transport fee, and pay securely online to book your date.`,
  },
  book: {
    title: `Book a Makeup Artist Online in ${location}`,
    description: `Check availability and book your makeup artist in ${location} online. Pay a 50% deposit or the full amount securely, and get instant booking confirmation.`,
  },
  about: {
    title: `About Temilola — Gleam by Temi`,
    description: `Meet Temilola, the makeup artist behind Gleam by Temi in ${location} — offering soft glam, event, and bridal makeup. Calm, professional glam tailored to your face, your outfit, and your moment.`,
  },
  faq: {
    title: `Frequently Asked Questions`,
    description: `Answers to common questions about booking makeup in ${location} — pricing, bridal trials, home service, same-day availability, and more.`,
  },
  training: {
    title: `Professional Makeup Training in Lagos | ${siteConfig.brand}`,
    description: `Hands-on professional makeup training from beginner to bridal specialty, with certification. Based in ${location}, open to local and international students who can attend in person.`,
  },
} as const;

export const homeCopy = {
  hero: {
    eyebrow: `Premium Makeup Artist · ${location}`,
    headline: "Makeup That Makes You Feel Effortlessly Confident",
    subheadline:
      "Professional makeup artist in Lagos — skin-prep focused, camera-ready, and designed to last beautifully from your first photo to your last dance.",
    trustLine: `Trusted as a professional makeup artist for soft glam, event, bridal, and photoshoot makeup, with home service across ${siteConfig.serviceArea}.`,
    badges: [
      "Makeup Artist",
      "Soft Glam",
      "Home Service",
      location,
    ],
    primaryCta: "Check Availability",
    secondaryCta: "Book Your Transformation",
  },
  trustStrip: [
    "Soft Glam Specialist",
    "Event Makeup",
    "Home Service Available",
    `Based in ${location}`,
    "Bridal Makeup",
  ],
  portfolio: {
    label: "Portfolio",
    headline: "Looks Created for Real Celebrations",
    paragraph:
      "Every face tells a different story. Browse bridal, soft glam, and event looks — then imagine yours.",
    cta: "View Full Portfolio",
    footnote: "Real clients. Real events. No filters on confidence.",
  },
  services: {
    label: "Services",
    headline: "Glam for Every Special Moment",
    intro:
      "Soft glam, event, birthday, bridal, and photoshoot-ready makeup tailored to your look, timeline, and venue.",
    cardCta: "Book This Service",
  },
  whyChooseUs: {
    label: "Why Gleam by Temi",
    headline: "Calm Service. Flawless, Camera-Ready Results.",
    paragraph:
      "Precision prep, clean tools, and looks tailored to your face and event.",
  },
  beforeAfter: {
    label: "Transformations",
    headline: "From Fresh Skin to a Finish That Holds",
    paragraph:
      "Every session begins with thoughtful skin prep, then builds into a polished look that enhances your features — never masks them.",
    cta: "Book Your Transformation",
  },
  testimonials: {
    label: "Client Love",
    headline: "Words From Brides, Birthday Girls & Event Clients",
    intro: "The calmest part of their getting-ready? Often the makeup chair.",
    ctaIntro: "Ready to feel that prepared?",
    cta: "Check Availability",
  },
  pricing: {
    label: "Packages",
    headline: "Clear Starting Points. No Surprises on the Basics.",
    intro:
      "Packages help you plan — your final quote reflects your date, location, and how many faces we're glamming.",
    note: siteConfig.pricingDisclaimer,
    cta: "View All Packages",
  },
  bookingProcess: {
    label: "How Booking Works",
    headline: "Three Steps to Your Glam Date",
    intro: "Simple, clear, and handled with care from first message to confirmed booking.",
    cta: "Start Your Booking",
  },
  faq: {
    label: "FAQ",
    headline: "Questions Before You Book",
    subtitle: "Straight answers — so you can decide with confidence.",
  },
  finalCta: {
    eyebrow: "Your Date Is Waiting",
    headline: "Ready to Reserve Your Glam Session?",
    paragraph:
      "Tell me your date, your event, and the look you're dreaming of. I'll confirm availability and guide you through the next steps.",
    primaryCta: "Check Availability",
    secondaryCta: "Book on WhatsApp",
  },
} as const;

export const servicesPageCopy = {
  hero: {
    label: "Services",
    title: "Makeup Services for Every Kind of Special Day",
    subtitle:
      "From soft glam sessions to bridal mornings and high-energy celebrations — each service is built around how you need to look, feel, and last.",
  },
  intro: {
    title: "Not Sure Which Service Fits?",
    body: "Bridal and traditional bookings include the fullest experience. Soft glam suits engagements and parties. Event glam is for when you want more definition. Send your date and occasion — I'll recommend the right fit.",
  },
  finalCta: {
    headline: "Know Your Date? Let's Secure Your Glam",
    subtitle: "Share your event details on WhatsApp or through the booking form.",
  },
} as const;

export const portfolioPageCopy = {
  hero: {
    label: "Portfolio",
    title: "A Curated Gallery of Client Glam",
    subtitle:
      "Filter by style, study the details, and picture how your own look could come together.",
  },
  intro:
    "These are real sessions — bridal, traditional, soft glam, events, and shoots across Lagos. Tap any look to view larger, or message me to book something similar.",
  galleryCta: "Book This Look",
  midCta: {
    text: "Love this style? Check availability for your date.",
    button: "Check Availability",
  },
} as const;

export const pricingPageCopy = {
  hero: {
    label: "Pricing",
    title: "Packages That Help You Plan Ahead",
    subtitle:
      "Single looks start from ₦35,000 and group bookings from ₦30,000 per face, plus a flat ₦30,000 transport fee. Your quote reflects your event date and party size.",
  },
  explanation: {
    title: "How Pricing Works",
    body: "I believe in clarity upfront — single looks start from ₦35,000 and group bookings from ₦30,000 per face. From there, your final quote is shaped by your event date, how many faces we're glamming, and a flat ₦30,000 transport fee.",
  },
  deposit: {
    title: "Securing Your Date",
    body: siteConfig.depositNote + " You'll receive confirmation and prep guidance once your deposit is received.",
  },
  travel: {
    title: "Home Service & Travel",
    body: `I travel across ${siteConfig.serviceArea} with a full professional kit. A flat ₦30,000 transport fee is added to every booking.`,
  },
  finalCta: {
    headline: "Need a Quote for Your Exact Event?",
    subtitle: "Send your date, location, and number of faces — I'll respond with availability and pricing.",
    cta: "Request a Custom Quote",
  },
} as const;

export const aboutPageCopy = {
  hero: {
    label: "About",
    title: "The Artist Behind the Brush",
    subtitle:
      "Temilola Shyllon — the face behind Gleam by Temi. Lagos makeup artist devoted to making women feel prepared, polished, and genuinely themselves.",
  },
  intro: {
    title: "Makeup Should Feel Like You — Just Elevated",
    paragraphs: [
      "I'm Temilola Shyllon, the makeup artist and founder behind Gleam by Temi — based in Lagos, specialising in soft glam, event, bridal, and traditional makeup.",
      "I started this work because I love the quiet confidence that appears when someone looks in the mirror and recognises themselves — just more radiant. That moment matters whether it's a wedding morning or a milestone birthday.",
      "On your day, I bring calm energy, punctual timing, and a kit that's clean, organised, and ready. No chaos. No rushing. Just focused glam that holds up to photos, dancing, and emotion.",
    ],
  },
  philosophy: {
    label: "Philosophy",
    title: "What Guides Every Session",
  },
  trust: {
    title: "Why Clients Book Again",
    body: "Brides refer their bridesmaids. Birthday clients return for the next celebration. It's not hype — it's consistency: prep, hygiene, communication, and a finish that still looks beautiful hours later.",
  },
  cta: "Check Availability",
} as const;

export const bookPageCopy = {
  hero: {
    label: "Book Now",
    title: "Let's Find a Date for Your Glam",
    subtitle:
      "The fastest way to hear back is WhatsApp. Prefer a form? Fill it in below — I'll confirm availability within 24 hours.",
  },
  form: {
    title: "Booking Request Form",
    intro: "Share a few details about your event. Required fields are marked — everything else helps me prepare your quote.",
    submitCta: "Submit Booking Request",
    whatsappCta: "Send Details on WhatsApp",
  },
  whatsappCard: {
    title: "Prefer WhatsApp?",
    body: "Send your name, date, location, and the service you need. Most inquiries get a reply the same day during business hours.",
    cta: "Send Booking Details",
  },
  afterSubmit: {
    title: "What Happens Next",
    steps: [
      "I review your date and service request.",
      "You receive availability confirmation and a quote if needed.",
      "Secure your booking with a deposit — then we prep for your day.",
    ],
  },
  success:
    "Your booking request has been received. We'll confirm availability and send the next steps shortly.",
} as const;

export const trainingPageCopy = {
  hero: {
    label: "Training",
    title: "Professional Makeup Training",
    subtitle:
      "Hands-on courses from beginner fundamentals to advanced bridal technique. Build real, career-ready skills with a working artist — in person in Lagos, Nigeria.",
  },
  intro: {
    title: "Why Train With Gleam by Temi?",
    body: "You learn hands-on, working on real faces from day one — not just theory. My courses cover the skills that get you booked: bridal glam, skin prep for every skin tone, long-wear technique, and client consultation. Small class sizes mean personal attention and honest feedback, whether you're just starting out or building toward a professional career.",
  },
  localSection: {
    label: "Local",
    title: "Makeup Training in Lagos",
    body: "All makeup classes are held in person in Lagos, Nigeria. If you're searching for a makeup course in Lagos or beginner makeup classes near you, this is hands-on, practical training — not video lessons — with a small class size for real feedback on your technique. Professional makeup training in Lagos here covers everything from foundation basics to bridal specialty work, taught by a working makeup artist who books real clients in the city.",
  },
  internationalSection: {
    label: "International Students",
    title: "International Makeup Training",
    body: "Training is delivered in person in Lagos, Nigeria — there is currently no remote or online format. International students are welcome to enroll in any course tier below; you'll just need to be in Lagos for the full duration of the course you choose. Certification is included with every tier, as it is for local students.",
  },
  curriculum: {
    label: "What You'll Learn",
    title: "Core Skills Covered Across All Levels",
    items: [
      "Skin analysis & prep techniques",
      "Foundation matching for dark skin tones",
      "Contouring, highlighting & sculpting",
      "Eye makeup — soft glam to dramatic",
      "Lash application & styling",
      "Bridal & traditional wedding looks",
      "Long-wear setting for Lagos heat",
      "Client consultation & pricing",
    ],
  },
  staticTiers: [
    {
      level: "Beginner" as const,
      title: "Foundation Course",
      description: "Start from zero. Learn skin prep, base application, and everyday glam techniques.",
      price: 150000,
      duration: "2 weeks",
      classSize: 6,
      certification: true,
      curriculum: ["Skin prep & analysis", "Foundation & concealer application", "Basic contouring & highlighting", "Everyday eye makeup", "Lip techniques", "Setting for longevity"],
    },
    {
      level: "Advanced" as const,
      title: "Professional Masterclass",
      description: "Elevate your artistry. Advanced techniques for bridal, editorial, and high-definition makeup.",
      price: 250000,
      duration: "3 weeks",
      classSize: 4,
      certification: true,
      curriculum: ["Advanced skin prep & correction", "Bridal glam — white & traditional", "Editorial & photoshoot techniques", "HD makeup for camera", "Client management & pricing", "Building your portfolio"],
    },
    {
      level: "Bridal Specialty" as const,
      title: "Bridal Intensive",
      description: "Specialise in bridal. Master the techniques that Lagos brides are willing to pay premium for.",
      price: 200000,
      duration: "1 week intensive",
      classSize: 4,
      certification: true,
      curriculum: ["Bridal consultation process", "White wedding & traditional looks", "Long-wear bridal setting", "Bridal party scheduling", "Pricing bridal packages", "Building bridal clientele"],
    },
  ],
  finalCta: {
    headline: "Ready to Start Your Makeup Career?",
    subtitle: "Message me on WhatsApp with questions about the next intake, or reserve your spot today.",
  },
} as const;

export const ctaBank = {
  whatsapp: [
    "Book on WhatsApp",
    "Send Booking Details",
    "Message on WhatsApp",
    "Chat to Book",
    "Reserve via WhatsApp",
    "Check Dates on WhatsApp",
    "Start on WhatsApp",
  ],
  booking: [
    "Check Availability",
    "Reserve Your Date",
    "Start Your Booking",
    "Request a Quote",
    "Book Your Session",
    "Secure Your Date",
    "Book This Service",
    "Submit Booking Request",
  ],
  portfolio: [
    "View Makeup Looks",
    "View Full Portfolio",
    "Book This Look",
    "See More Looks",
    "Browse the Gallery",
  ],
  pricing: [
    "Request a Custom Quote",
    "View All Packages",
    "Get Your Quote",
    "See Package Details",
  ],
  bridal: [
    "Book Bridal Makeup",
    "Reserve Your Wedding Date",
    "Plan Your Bridal Look",
    "Book a Bridal Trial",
  ],
  final: [
    "Check Availability",
    "Book on WhatsApp",
    "Reserve Your Glam Session",
    "Let's Plan Your Look",
  ],
} as const;
