import type { Metadata } from "next";
import { cormorant, jakarta } from "@/app/fonts";
import "../globals.css";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `${siteConfig.brand} | Book Your Glam`,
  description: siteConfig.tagline,
  alternates: { canonical: `${siteConfig.url}/links` },
};

export default function LinksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen antialiased font-body bg-gradient-to-b from-bg-cream via-bg-ivory to-bg-blush">
        {children}
      </body>
    </html>
  );
}
