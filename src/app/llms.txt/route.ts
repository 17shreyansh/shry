import { FOCUS } from "@/content/focus";
import { GUIDES } from "@/content/guides";
import { SERVICES } from "@/content/services";
import { PROJECTS, SITE } from "@/content/site";

export const dynamic = "force-static";

/** A plain-text map of the site for AI assistants, built from the same content as the pages. */
export function GET() {
  const line = (path: string, name: string, text: string) => `- [${name}](${SITE.url}${path}): ${text}`;
  const body = [
    `# ${SITE.name}`, "", `> ${SITE.description}`, "", `Contact: ${SITE.email}, ${SITE.phone}. ${SITE.reach}`, "",
    "## Services", ...SERVICES.map((s) => line(`/services/${s.slug}`, s.name, s.tagline)), ...FOCUS.map((f) => line(`/services/${f.slug}`, f.name, f.answer)), line("/ai-automation", "AI automation", "AI inside workflows a business already runs, with a person approving what matters."), "",
    "## Work", ...PROJECTS.map((p) => line(`/work/${p.id}`, p.name, `${p.product}${p.ownedBy ? ` ${p.ownedBy.note}` : ""}`)), "",
    "## Guides", ...GUIDES.map((g) => line(`/guides/${g.slug}`, g.title, g.answer)), "",
    "## Company", line("/about", "About", "The team and how it works."), line("/process", "Process", "Four steps from first conversation to support."), line("/contact", "Contact", "Project enquiry form."), "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
