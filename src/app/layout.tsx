import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SITE } from "@/content/site";

const bricolage = localFont({ src: "../fonts/bricolage.woff2", weight: "200 800", variable: "--font-bricolage", display: "swap" });
const geist = localFont({ src: "../fonts/geist.woff2", weight: "100 900", variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Website Development & Business Software | SHRY",
    template: "%s | SHRY",
  },
  description: SITE.description,
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "SHRY",
    url: SITE.url + "/",
    title: "SHRY — Websites, Software & AI Automation for Growing Businesses",
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#F2F4EF" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "SHRY",
  url: SITE.url + "/",
  description: SITE.description,
  email: SITE.email || undefined,
  telephone: SITE.phone || undefined,
  areaServed: {
    "@type": "Country",
    name: "India",
  },
  knowsAbout: [
    "Website Development",
    "Custom Software Development",
    "Web Application Development",
    "Mobile App Development",
    "SaaS Product Development",
    "AI Automation",
    "Business Process Automation",
    "Software Integration",
    "API Development",
    "Website Maintenance",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "SHRY",
  url: SITE.url + "/",
  description: SITE.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${geist.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-lime focus:px-5 focus:py-3">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
