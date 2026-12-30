import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CTA } from "@/components/CTA";
import { DataTable } from "@/components/DataTable";
import { FAQ } from "@/components/FAQ";
import { JsonLd } from "@/components/JsonLd";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { FOCUS } from "@/content/focus";
import { GUIDES } from "@/content/guides";
import { SERVICES } from "@/content/services";
import { SITE } from "@/content/site";
import { ORG_ID, seo, SITE_ID } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ slug: g.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, g = GUIDES.find((x) => x.slug === slug);
  return g ? seo({ title: g.metaTitle, description: g.metaDescription, path: `/guides/${g.slug}`, type: "article", published: g.published, modified: g.modified }) : {};
}
const id = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const day = (d: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

export default async function Page({ params }: Props) {
  const { slug } = await params, g = GUIDES.find((x) => x.slug === slug);
  if (!g) notFound();
  const url = `${SITE.url}/guides/${g.slug}`;
  const services = g.related.map((r) => { const f = FOCUS.find((x) => x.slug === r); if (f) return { href: `/services/${r}`, name: f.name }; const s = SERVICES.find((x) => x.slug === r); return s ? { href: `/services/${r}`, name: s.shortName } : null; }).filter((x) => x !== null);
  return (
    <>
      <JsonLd data={{ "@type": "Article", "@id": `${url}#article`, headline: g.title, description: g.metaDescription, abstract: g.answer, datePublished: g.published, dateModified: g.modified, inLanguage: "en-IN", image: `${SITE.url}/opengraph-image`, mainEntityOfPage: url, author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID }, isPartOf: { "@id": SITE_ID }, citation: g.sources?.map((s) => s.href) }} />
      <PageHero compact path={`/guides/${g.slug}`} crumbs={[{ label: "Home", href: "/" }, { label: "Guides", href: "/guides" }, { label: g.title }]} lines={[g.title]} lead={<>By SHRY. Updated <time dateTime={g.modified}>{day(g.modified)}</time>. {g.minutes} minute read.</>} />
      <Light>
        <div className="wrap space grid gap-x-12 gap-y-12 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <nav aria-label="On this page" className="lg:sticky lg:top-28">
              <h2 className="t4">On this page</h2>
              <ol className="mt-4 space-y-2.5">{g.body.map((b) => <li key={b.h}><a className="text-mute hover:text-ink hover:underline" href={`#${id(b.h)}`}>{b.h}</a></li>)}</ol>
            </nav>
          </aside>
          <article className="min-w-0 lg:col-span-8">
            <p className="t3 !font-medium !leading-[1.32]">{g.answer}</p>
            {g.body.map((b) => (
              <section key={b.h} id={id(b.h)} className="scroll-mt-28 pt-14">
                <h2 className="t3 !text-[clamp(1.6rem,2.6vw,2.4rem)]">{b.h}</h2>
                {b.p?.map((p) => <p key={p.slice(0, 40)} className="mt-5 max-w-[44rem] text-[1.12rem] leading-[1.7]">{p}</p>)}
                {"list" in b && (b.ordered
                  ? <ol className="mt-5 max-w-[44rem] list-decimal space-y-3 pl-6 text-[1.12rem] leading-relaxed marker:font-medium">{b.list.map((l) => <li key={l} className="pl-2">{l}</li>)}</ol>
                  : <ul className="mt-5 max-w-[44rem] space-y-3 text-[1.12rem] leading-relaxed">{b.list.map((l) => <li key={l} className="flex gap-4"><span aria-hidden className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-lime ring-1 ring-ink" />{l}</li>)}</ul>)}
                {"table" in b && <div className="mt-7"><DataTable head={b.table.head} rows={b.table.rows} /></div>}
              </section>
            ))}
            {g.slug === "prepare-for-software-project" && <p className="mt-6"><Link className="btn" href="/#planner">Open the planner</Link></p>}
            {g.sources && <section className="pt-14"><h2 className="t4">Sources</h2><ul className="mt-3 space-y-2">{g.sources.map((s) => <li key={s.href}><a className="link" href={s.href} target="_blank" rel="noopener">{s.label}</a></li>)}</ul></section>}
            <section className="mt-14 rounded-[16px] bg-card p-7"><h2 className="t4">Related services</h2><ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">{services.map((s) => <li key={s.href}><Link className="link" href={s.href}>{s.name}</Link></li>)}</ul></section>
          </article>
        </div>
        <div className="[&>section]:!pt-0"><FAQ items={g.faq} title="Related questions" /></div>
      </Light>
      <CTA />
    </>
  );
}
