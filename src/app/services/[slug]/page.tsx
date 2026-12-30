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
import { SERVICES } from "@/content/services";
import { PROJECTS } from "@/content/site";

/** SEO-optimised metadata per service — much more descriptive than just 'Build'. */
const META: Record<string, { title: string; description: string }> = {
  build: {
    title: "Website & Software Development Services",
    description: "SHRY builds business websites, web applications, mobile apps, SaaS products and custom software for growing businesses across India.",
  },
  connect: {
    title: "Software Integrations & Business Automation",
    description: "API integrations, workflow automation and AI-assisted processes that connect your business tools and reduce repetitive manual work.",
  },
  operate: {
    title: "Website Maintenance & Technical Support",
    description: "Ongoing maintenance, hosting, troubleshooting and continuous improvement for the websites and software your business depends on.",
  },
};

export function generateStaticParams() { return SERVICES.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) return {};
  const meta = META[s.slug] ?? { title: s.name, description: s.intro };
  return { title: meta.title, description: meta.description, alternates: { canonical: `/services/${s.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = SERVICES.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = SERVICES[i];
  const next = SERVICES[(i + 1) % SERVICES.length];
  const prev = SERVICES[(i + SERVICES.length - 1) % SERVICES.length];

  // Find projects related to this service
  const relatedProjects = PROJECTS.filter((p) => p.relatedServices?.includes(s.slug));

  return (
    <>
      <JsonLd data={{ "@type": "Service", name: s.name, description: s.intro, provider: { "@type": "Organization", name: "SHRY", url: "https://shry.in/" }, areaServed: { "@type": "Country", name: "India" } }} />
      <PageHero exhibit={({ build: "window", connect: "links", operate: "gyro" } as const)[s.slug]} path={`/services/${s.slug}`} crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: s.shortName }]} lines={s.headline} lead={s.intro} />
      <Light>

      <Section id="included" title="What's included.">
        <ul className="rows">
          {s.includes.map((x) => <li key={x.title} className="grid gap-x-12 gap-y-2 py-7 lg:grid-cols-12"><h3 className="t3 lg:col-span-6">{x.title}</h3><p className="text-[1.08rem] leading-relaxed text-mute lg:col-span-6">{x.text}</p></li>)}
        </ul>
        {s.stack && <p className="mt-8 text-mute">We commonly build with {s.stack.slice(0, -1).join(", ")} and {s.stack[s.stack.length - 1]}.</p>}
      </Section>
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
