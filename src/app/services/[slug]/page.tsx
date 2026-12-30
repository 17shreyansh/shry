import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { Steps } from "@/components/Steps";
import { WorkGrid } from "@/components/Work";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { FocusPage } from "@/components/FocusPage";
import { FOCUS } from "@/content/focus";
import { seo, serviceLd } from "@/lib/seo";
import { SERVICES } from "@/content/services";
import { PROJECTS } from "@/content/site";

const META: Record<string, { title: string; description: string }> = {
  build: { title: "Software Development Company in India", description: "Business websites, web applications, mobile apps, SaaS products and custom software, designed and built by one senior team in India." },
  connect: { title: "API Integration & Workflow Automation Services", description: "We connect your website, CRM, accounting and messaging tools and automate the repetitive steps between them, so nothing is typed twice." },
  operate: { title: "Website Maintenance & Support Services in India", description: "Updates, hosting, backups, fixes and steady improvement for websites and software, including systems that someone else built." },
};

export const dynamicParams = false;
export function generateStaticParams() { return [...SERVICES, ...FOCUS].map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = FOCUS.find((x) => x.slug === slug);
  if (f) return seo({ title: f.metaTitle, description: f.metaDescription, path: `/services/${f.slug}` });
  const s = SERVICES.find((x) => x.slug === slug);
  return s ? seo({ ...META[s.key], path: `/services/${s.slug}` }) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = FOCUS.find((x) => x.slug === slug);
  if (f) return <FocusPage f={f} />;
  const i = SERVICES.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = SERVICES[i];
  const next = SERVICES[(i + 1) % SERVICES.length];
  const prev = SERVICES[(i + SERVICES.length - 1) % SERVICES.length];

  // Find projects related to this service
  const relatedProjects = PROJECTS.filter((p) => p.relatedServices?.includes(s.key));

  return (
    <>
      <JsonLd data={serviceLd(s.name, s.intro, `/services/${s.slug}`, s.includes)} />
      <PageHero exhibit={({ build: "window", connect: "links", operate: "gyro" } as const)[s.key]} path={`/services/${s.slug}`} crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: s.shortName }]} lines={s.headline} lead={s.intro} />
      <Light>

      <Section id="included" title="What's included.">
        <ul className="rows">
          {s.includes.map((x) => <li key={x.title} className="grid gap-x-12 gap-y-2 py-7 lg:grid-cols-12"><h3 className="t3 lg:col-span-6">{x.title}</h3><p className="text-[1.08rem] leading-relaxed text-mute lg:col-span-6">{x.text}</p></li>)}
        </ul>
        {s.stack && <p className="mt-8 text-mute">We commonly build with {s.stack.slice(0, -1).join(", ")} and {s.stack[s.stack.length - 1]}.</p>}
      </Section>
      {s.key === "build" && (
        <Section id="focus" tight title="Pick what you need">
          <ul className="rows">{FOCUS.map((x) => <li key={x.slug}><Link href={`/services/${x.slug}`} className="fill-row grid gap-x-12 gap-y-2 py-7 transition-[padding] duration-500 ease-out hover:px-5 md:hover:px-8 lg:grid-cols-12"><h3 className="t3 lg:col-span-6">{x.name}</h3><p className="leading-relaxed text-mute lg:col-span-6">{x.lead}</p></Link></li>)}</ul>
        </Section>
      )}
      <Section id="fit" tight title="A good fit when:">
        <ul className="grid gap-3 md:grid-cols-3">{s.fit.map((f) => <li key={f} className="t4 rounded-[20px] bg-card p-7 !leading-[1.3] md:min-h-[13rem]">{f}</li>)}</ul>
      </Section>
      <Section id="how" tight title="How it works.">
        <Steps items={s.steps} />
      </Section>
      {relatedProjects.length > 0 && (
        <Section id="related" tight title="Work like this.">
          <WorkGrid projects={relatedProjects} feature={relatedProjects.length % 2 === 1} />
        </Section>
      )}
      <div className="[&>section]:!pt-0"><FAQ items={s.faq} /></div>
      <nav aria-label="More services" className="wrap pb-[var(--space)]">
        <ul className="rows">{[next, prev].map((x) => <li key={x.slug}><Link href={`/services/${x.slug}`} className="fill-row t3 py-8 transition-[padding] duration-500 ease-out hover:px-5 md:hover:px-8">{x.shortName}</Link></li>)}</ul>
      </nav>
      </Light>
      <CTA topic={s.shortName} label={`Discuss ${s.shortName.toLowerCase()}`} />
    </>
  );
}
