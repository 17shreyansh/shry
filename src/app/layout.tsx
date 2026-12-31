import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Loader } from "@/components/Loader";
import { MODELS } from "@/gl/model";
import { StageHost } from "@/components/StageHost";
import { Tilt } from "@/components/Tilt";
import { Footer } from "@/components/Footer";
import { SITE } from "@/content/site";
import { seo, siteGraph } from "@/lib/seo";

const bricolage = localFont({ src: "../fonts/bricolage.woff2", weight: "200 800", variable: "--font-bricolage", display: "swap" });
const geist = localFont({ src: "../fonts/geist.woff2", weight: "100 900", variable: "--font-geist", display: "swap" });

const home = seo({ title: "Website, App & Custom Software Development in India", description: SITE.description, path: "/" });
export const metadata: Metadata = {
  ...home,
  metadataBase: new URL(SITE.url),
  title: { default: "Website, App & Custom Software Development in India | SHRY", template: "%s | SHRY" },
  applicationName: "SHRY",
  authors: [{ name: "SHRY", url: SITE.url }],
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  // Set these on the server to verify the site with Google Search Console and Bing Webmaster Tools.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
};

export const viewport: Viewport = { themeColor: "#08090B" };

// Decided before first paint: 3D stage, or the still version for reduced motion, old devices and machines
// that would have to draw 3D without a graphics card. The home page with 3D also gets the loader (`boot`), with a time limit in case scripts fail. Add ?3d=1 to an address to force the stage when testing.
const GL_CHECK = `try{var f=/[?&]3d=1/.test(location.search),g=matchMedia("(prefers-reduced-motion: reduce)").matches&&!f?null:document.createElement("canvas").getContext("webgl2"),i=g&&g.getExtension("WEBGL_debug_renderer_info"),n=g?String(g.getParameter(i?i.UNMASKED_RENDERER_WEBGL:g.RENDERER)):"";if(g&&(f||!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(n)))document.documentElement.classList.add("gl"),(function(l){l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.href="${MODELS}";document.head.appendChild(l)})(document.createElement("link")),location.pathname==="/"&&!location.hash&&(document.documentElement.classList.add("boot"),setTimeout(function(){document.documentElement.classList.remove("boot")},14000));var l=g&&g.getExtension("WEBGL_lose_context");l&&l.loseContext()}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${bricolage.variable} ${geist.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: GL_CHECK }} /></head>
      <body>
        <StageHost />
        <Loader />
        <Tilt />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-lime focus:px-5 focus:py-3">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
