import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Light } from "@/components/Light";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Screens } from "@/components/Work";
import { Gallery } from "@/components/Gallery";
import { CTA } from "@/components/CTA";
import { PROJECTS } from "@/content/site";
import { projectLd, seo } from "@/lib/seo";
import { SERVICES } from "@/content/services";

const META: Record<string, { title: string; description: string }> = {
  mycloudpg: { title: "MyCloudPG: PG Management Software Case Study", description: "How SHRY designed and built MyCloudPG, web software that manages rooms, residents and rent for PG and student accommodation owners in India." },
  nirmanveda: { title: "Nirmanveda: Construction Materials App Case Study", description: "How SHRY built Nirmanveda for RSD Bharti Ltd.: Android and iOS apps and a website for ordering cement, steel, bricks and sand in Bihar." },
  leadora: { title: "Leadora: Chatbot and Lead Capture SaaS Case Study", description: "Leadora by Affobe Digitals adds a chatbot, forms, analytics and uptime monitoring with one script. Designed and built by SHRY's founder." },
};

export function generateStaticParams() { return PROJECTS.map((p) => ({ slug: p.id })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.id === slug);
  if (!p) return {};
  return seo({
    title: META[p.id]?.title ?? `${p.name}: ${p.kind}`,
    description: META[p.id]?.description ?? p.product,
    path: `/work/${p.id}`,
    image: p.image ? { url: p.image, width: 1440, height: 900, alt: `${p.name} screenshot` } : undefined,
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = PROJECTS.findIndex((x) => x.id === slug);
  if (i < 0) notFound();
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  const facts: [string, React.ReactNode][] = [
    p.ownedBy ? ["Product of", p.ownedBy.name] : p.client ? ["Client", p.client] : ["Built by", "SHRY"],
    p.ownedBy ? ["Built by", "Shreyansh"] : ["Type", p.kind],
    ["Platform", p.platform],
    ["Status", p.url ? "Live" : "Delivered"],
  ];
  const services = SERVICES.filter((s) => p.relatedServices?.includes(s.key));
  const shots = p.gallery?.filter((g) => g.src !== p.image) ?? [];

  return (
    <>
      <JsonLd data={projectLd(p)} />
      <PageHero exhibit={i}
        path={`/work/${p.id}`} crumbs={[{ label: "Home", href: "/" }, { label: "Work", href: "/work" }, { label: p.name }]}
        lines={[p.name]} lead={p.product}
        actions={(p.url || p.links?.length) ? (
          <>
            {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn">Visit {p.name}</a>}
            {p.links?.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-line">{l.label}</a>)}
          </>
        ) : undefined}
      />
      <Light>
      <div className="wrap pt-[var(--space)]">
        <div className="still"><Screens p={p} wide /></div>
        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4">
          {facts.map(([k, v]) => <div key={k}><dt className="text-mute">{k}</dt><dd className="mt-1 text-[1.1rem] font-medium">{v}</dd></div>)}
        </dl>
        {p.ownedBy && <p className="mt-8 max-w-[44rem] leading-relaxed text-mute">{p.ownedBy.note} {p.ownedBy.href && <a href={p.ownedBy.href} target="_blank" rel="noopener noreferrer" className="link text-ink">About {p.ownedBy.name}</a>}</p>}
      </div>

      <Section id="problem" title="The problem, and what we did.">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <div><h3 className="t4">The problem</h3><p className="mt-3 text-[1.15rem] leading-relaxed text-mute">{p.problem}</p></div>
          <div><h3 className="t4">{p.contributionLabel ?? "What SHRY did"}</h3><p className="mt-3 text-[1.15rem] leading-relaxed text-mute">{p.contribution}</p><p className="mt-5 leading-relaxed">{p.role.join(", ")}</p></div>
        </div>
      </Section>
      {p.stats && p.stats.length > 0 && (
        <section aria-label="Key facts" className="wrap pb-[var(--space)]">
          <dl className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {p.stats.map((st) => <div key={st.label} className="flex flex-col-reverse justify-end border-t-[1.5px] border-ink pt-5"><dt className="mt-3 max-w-[17rem] leading-relaxed text-mute">{st.label}</dt><dd className="t2">{st.value}</dd></div>)}
          </dl>
        </section>
      )}
      {p.story && p.story.length > 0 && (
        <Section id="overview" tight title="How it works.">
          <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12"><div className="space-y-6 lg:col-span-7 lg:col-start-6">{p.story.map((t) => <p key={t.slice(0, 32)} className="text-[1.15rem] leading-relaxed">{t}</p>)}</div></div>
        </Section>
      )}
      {shots.length > 0 && <Section id="screens" tight title={`Inside ${p.name}.`}><Gallery name={p.name} shots={shots} /></Section>}
      {p.highlights && p.highlights.length > 0 && (
        <Section id="highlights" tight title="What's in it." lead={services.length > 0 && <>Services involved: {services.map((s, k) => <span key={s.slug}>{k > 0 && ", "}<Link className="link text-ink" href={`/services/${s.slug}`}>{s.shortName}</Link></span>)}</>}>
          <ul className="grid gap-x-12 md:grid-cols-2">{p.highlights.map((h) => <li key={h} className="border-t border-line py-5 text-[1.08rem] leading-relaxed">{h}</li>)}</ul>
        </Section>
      )}
      <nav aria-label="Next project" className="wrap pb-[var(--space)]">
        <Link href={`/work/${next.id}`} className="fill-row border-y border-line py-10 transition-[padding] duration-500 ease-out hover:px-5 md:py-14 md:hover:px-8">
          <span className="text-mute">Next project</span><span className="t2 mt-1 block">{next.name}</span>
        </Link>
      </nav>
      </Light>
      <CTA />
    </>
  );
}
