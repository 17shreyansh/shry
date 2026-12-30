import { seo } from "@/lib/seo";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { ServiceRows } from "@/components/Services";
import Link from "next/link";
import { Section } from "@/components/Section";
import { FOCUS } from "@/content/focus";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { GENERAL_FAQ } from "@/content/faq";

export const metadata = seo({
  title: "Software, Website & Automation Services",
  description: "Websites, mobile apps, web applications, SaaS, integrations, AI automation and maintenance from one senior team, for businesses across India.",
  path: "/services",
});

export default function Page() {
  return (
    <>
      <PageHero exhibit="window" path="/services" crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]} lines={["Software services", "that build, connect", "and maintain"]} lead="One technology partner for the whole life of your systems: the first version, the connections between tools, and day-to-day maintenance." />
      <Light>
      <section aria-label="Services" className="wrap pt-[var(--space)]"><ServiceRows /></section>
      <Section id="focus" title="Looking for something specific?">
        <ul className="grid gap-x-12 md:grid-cols-2">{FOCUS.map((f) => <li key={f.slug} className="border-t border-line"><Link href={`/services/${f.slug}`} className="group block py-7"><h3 className="t3 underline decoration-transparent decoration-[3px] underline-offset-[0.2em] transition-colors group-hover:decoration-lime">{f.name}</h3><p className="mt-2 max-w-[34rem] leading-relaxed text-mute">{f.lead}</p></Link></li>)}</ul>
      </Section>
      <div className="[&>section]:!pt-0"><FAQ items={GENERAL_FAQ} /></div>
      </Light>
      <CTA />
    </>
  );
}
