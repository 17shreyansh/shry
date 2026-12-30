import Link from "next/link";
import { CTA } from "@/components/CTA";
import { JsonLd } from "@/components/JsonLd";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { GUIDES } from "@/content/guides";
import { SITE } from "@/content/site";
import { seo } from "@/lib/seo";

export const metadata = seo({
  title: "Guides to Buying Software, Apps and Automation",
  description: "Plain guides for business owners in India: what decides software cost, custom or ready-made, WhatsApp app or API, and how to write a brief.",
  path: "/guides",
});

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@type": "ItemList", name: "SHRY guides", itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.title, url: `${SITE.url}/guides/${g.slug}` })) }} />
      <PageHero exhibit="pins" path="/guides" crumbs={[{ label: "Home", href: "/" }, { label: "Guides" }]} lines={["Guides for", "buying software"]} lead="Short, plain answers to the questions business owners ask us before a project." />
      <Light>
        <ul className="wrap space rows">
          {GUIDES.map((g) => (
            <li key={g.slug}><Link href={`/guides/${g.slug}`} className="fill-row py-9 transition-[padding] duration-500 ease-out hover:px-5 md:hover:px-8">
              <div className="grid gap-x-12 gap-y-3 lg:grid-cols-12"><h2 className="t3 lg:col-span-6">{g.title}</h2><p className="leading-relaxed text-mute lg:col-span-6">{g.metaDescription}</p></div>
            </Link></li>
          ))}
        </ul>
      </Light>
      <CTA title="Have a question we missed?" text="Ask us directly. If it helps other people too, it may become a guide." label="Ask a question" />
    </>
  );
}
