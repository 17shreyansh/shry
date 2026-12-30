import type { MetadataRoute } from "next";
import { FOCUS } from "@/content/focus";
import { GUIDES } from "@/content/guides";
import { SERVICES } from "@/content/services";
import { PROJECTS, SITE } from "@/content/site";

/** Change a date only when that page's content really changes; search engines learn to ignore false ones. */
const UPDATED = "2026-12-30";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, lastModified = UPDATED, images?: string[]) => ({ url: `${SITE.url}${path}`, lastModified, ...(images?.length ? { images: images.map((i) => SITE.url + i) } : {}) });
  return [
    page(""), page("/services"),
    ...[...SERVICES, ...FOCUS].map((s) => page(`/services/${s.slug}`)),
    page("/ai-automation"), page("/work"),
    ...PROJECTS.map((p) => page(`/work/${p.id}`, UPDATED, p.gallery?.map((g) => g.src))),
    page("/guides"), ...GUIDES.map((g) => page(`/guides/${g.slug}`, g.modified)),
    page("/process"), page("/about"), page("/contact"), page("/privacy", "2026-10-20"), page("/terms", "2026-10-20"),
  ];
}
