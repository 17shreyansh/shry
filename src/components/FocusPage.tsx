import Link from "next/link";
import type { Focus } from "@/content/focus";
import { GUIDES } from "@/content/guides";
import { PROJECTS } from "@/content/site";
import { CTA } from "@/components/CTA";
import { DataTable } from "@/components/DataTable";
import { FAQ } from "@/components/FAQ";
import { JsonLd } from "@/components/JsonLd";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { WorkGrid } from "@/components/Work";
import { serviceLd } from "@/lib/seo";

/** A service page for one search topic: a direct answer first, then what is included, cost, time, fit and proof. */
export function FocusPage({ f }: { f: Focus }) {
  const path = `/services/${f.slug}`;
  const projects = f.projects.map((id) => PROJECTS.find((p) => p.id === id)!).filter(Boolean);
  const guides = f.guides.map((g) => GUIDES.find((x) => x.slug === g)!).filter(Boolean);
  return (
    <>
      <JsonLd data={serviceLd(f.name, f.metaDescription, path, f.gets)} />
      <PageHero exhibit={f.exhibit} path={path} crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: f.name }]} lines={f.headline} lead={f.lead} actions={<Link className="btn" href={`/contact?topic=${encodeURIComponent("Websites & Software")}`}>Discuss your project</Link>} />
      <Light>
        <section aria-labelledby="answer-h" className="wrap space grid gap-x-12 gap-y-6 lg:grid-cols-12">
          <h2 id="answer-h" className="t2 lg:col-span-5">{f.question}</h2>
          <p className="t3 !font-medium !leading-[1.3] lg:col-span-7">{f.answer}</p>
        </section>
        <Section id="included" tight title="What you get">
          <ul className="grid gap-x-12 md:grid-cols-2">
            {f.gets.map((g) => <li key={g.title} className="border-t border-line py-7"><h3 className="t4">{g.title}</h3><p className="mt-2 max-w-[34rem] leading-relaxed text-mute">{g.text}</p></li>)}
          </ul>
        </Section>
      </Light>
      <div className="light on-lime" data-ground="light">
        <Section id="cost" title={`What decides the cost of ${f.name.toLowerCase().replace("saas", "SaaS")}?`} lead={<>We put the scope and one total cost in writing before work starts. <Link className="link text-ink" href="/guides/what-decides-software-cost">Read how software is priced</Link></>}>
          <DataTable head={["Factor", "Costs less", "Costs more"]} rows={f.cost.map((c) => [c.factor, c.less, c.more])} />
        </Section>
      </div>
      <Light>
        <section className="wrap space grid gap-x-12 gap-y-14 lg:grid-cols-2">
          <div><h2 className="t2">How long does it take?</h2><p className="mt-6 max-w-[34rem] text-[1.15rem] leading-relaxed">{f.time}</p><p className="mt-5"><Link className="link" href="/process">See each step of the process</Link></p></div>
          <div><h2 className="t2">{f.skip.title}</h2><ul className="rows mt-6">{f.skip.points.map((p) => <li key={p} className="py-4 text-[1.08rem] leading-relaxed">{p}</li>)}</ul></div>
        </section>
        <Section id="proof" tight title="Built by us, live today"><WorkGrid projects={projects} feature={projects.length === 1} /></Section>
        <div className="[&>section]:!pt-0"><FAQ items={f.faq} title={`${f.name} questions`} /></div>
        <nav aria-label="Related guides" className="wrap pb-[var(--space)]">
          <h2 className="t4 mb-5">Read before you decide</h2>
          <ul className="rows">{guides.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`} className="fill-row t3 py-7 transition-[padding] duration-500 ease-out hover:px-5 md:hover:px-8">{g.title}</Link></li>)}</ul>
        </nav>
      </Light>
      <CTA topic="Websites & Software" title={`Need ${f.name.toLowerCase().replace("saas", "SaaS")}?`} text="Tell us what you want to build. We will reply with questions, then a written scope and cost." />
    </>
  );
}
