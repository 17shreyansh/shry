import type { Metadata } from "next";
import { PROJECTS, SITE } from "@/content/site";
import { FOUNDER } from "@/content/team";

/** Page metadata with its own canonical, Open Graph and Twitter tags. Titles get " | SHRY" from the layout, so keep them under about 53 characters. */
export function seo({ title, description, path, image, type = "website", published, modified }: {
  title: string; description: string; path: string; image?: { url: string; width: number; height: number; alt: string }; type?: "website" | "article"; published?: string; modified?: string;
}): Metadata {
  const images = [image ?? { url: "/opengraph-image", width: 1200, height: 630, alt: "SHRY: we engineer the software businesses run on" }];
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | SHRY`, description, url: path, siteName: "SHRY", locale: "en_IN", images,
      ...(type === "article" ? { type: "article" as const, publishedTime: published, modifiedTime: modified ?? published, authors: [SITE.url] } : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title: `${title} | SHRY`, description, images: images.map((i) => i.url) },
  };
}

export const ORG_ID = `${SITE.url}/#organization`;
export const SITE_ID = `${SITE.url}/#website`;
export const FOUNDER_ID = `${SITE.url}/about#founder`;
const abs = (p: string) => new URL(p, SITE.url).toString();
/** Profile links that only point at a network's home page are placeholders. */
export const realLinks = (links: { href: string }[]) => links.map((l) => l.href).filter((h) => h.startsWith("http") && new URL(h).pathname.length > 1);

/** One connected graph for the business, its founder and its site. Every page carries it; other pages point back by @id. */
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": ORG_ID, name: SITE.name, url: SITE.url, description: SITE.description, slogan: SITE.tagline,
      logo: { "@type": "ImageObject", url: abs("/brand/shry-logo-light.png") }, image: abs("/opengraph-image"),
      email: SITE.email || undefined, telephone: SITE.phone || undefined,
      contactPoint: { "@type": "ContactPoint", contactType: "sales", email: SITE.email || undefined, telephone: SITE.phone || undefined, areaServed: "IN", url: abs("/contact") },
      areaServed: { "@type": "Country", name: "India" }, founder: { "@id": FOUNDER_ID },
      sameAs: realLinks(SITE.socials).length ? realLinks(SITE.socials) : undefined,
      knowsAbout: ["Website development", "Custom software development", "Web application development", "Mobile app development", "SaaS development", "AI automation", "Workflow automation", "API integration", "Website maintenance"],
    },
    { "@type": "Person", "@id": FOUNDER_ID, name: FOUNDER.name, jobTitle: FOUNDER.role, image: abs("/team/shreyansh.webp"), worksFor: { "@id": ORG_ID }, sameAs: realLinks(FOUNDER.socials) },
    { "@type": "WebSite", "@id": SITE_ID, url: SITE.url, name: SITE.name, description: SITE.description, inLanguage: "en-IN", publisher: { "@id": ORG_ID } },
  ],
};

export const serviceLd = (name: string, description: string, path: string, items: { title: string; text: string }[] = []) => ({
  "@type": "Service", "@id": `${abs(path)}#service`, name, description, url: abs(path), serviceType: name,
  provider: { "@id": ORG_ID }, areaServed: { "@type": "Country", name: "India" },
  ...(items.length ? { hasOfferCatalog: { "@type": "OfferCatalog", name, itemListElement: items.map((i) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: i.title, description: i.text } })) } } : {}),
});

/** Products of other companies are credited to them; SHRY or its founder is the creator. */
export const projectLd = (p: (typeof PROJECTS)[number]) => ({
  "@type": "SoftwareApplication", "@id": `${abs(`/work/${p.id}`)}#app`, name: p.name, description: p.product, url: p.url, applicationCategory: "BusinessApplication", operatingSystem: p.id === "nirmanveda" ? "Android, iOS, Web" : "Web",
  image: p.image && abs(p.image), screenshot: p.gallery?.map((g) => abs(g.src)), sameAs: p.links?.map((l) => l.href),
  creator: { "@id": p.ownedBy ? FOUNDER_ID : ORG_ID }, ...(p.ownedBy ? { publisher: { "@type": "Organization", name: p.ownedBy.name, url: p.ownedBy.href } } : p.client ? { publisher: { "@type": "Organization", name: p.client } } : {}),
});
