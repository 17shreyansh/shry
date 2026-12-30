import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { StageHost } from "@/components/StageHost";
import { Tilt } from "@/components/Tilt";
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

export const viewport: Viewport = { themeColor: "#08090B" };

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

// Decided before first paint: 3D stage, or the still version for reduced motion and old devices.
const GL_CHECK = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&document.createElement("canvas").getContext("webgl2"))document.documentElement.classList.add("gl")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${geist.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: GL_CHECK }} /></head>
      <body>
        <StageHost />
        <Tilt />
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
