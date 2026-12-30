import type { Metadata } from "next";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { TeamSection } from "@/components/TeamSection";
import { CTA } from "@/components/CTA";
import { FOUNDER } from "@/content/team";
import { SECTORS } from "@/content/site";

export const metadata: Metadata = {
  title: "About SHRY — Technology Partner for Growing Businesses",
  description:
    "SHRY is a technology partner that builds websites, custom software and AI automations for businesses. Meet the team, learn our approach, and see how we work.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  ["Plain language", "You shouldn't need to speak software to make good technology decisions."],
  ["Direct access", "You speak with the engineers who design your databases, write your APIs and maintain your infrastructure."],
  ["Honest scope", "We agree scope, timeline and cost in writing before work starts."],
  ["Built to last", "Systems that can be maintained, understood and improved over time."],
];

// Profile links that only point at a network's home page are placeholders, so they stay hidden.
const socials = FOUNDER.socials.filter((s) => s.href.startsWith("mailto:") || new URL(s.href).pathname.length > 1);

export default function AboutPage() {
  return (
    <>
      <PageHero exhibit="inside"
        path="/about" crumbs={[{ label: "Home", href: "/" }, { label: "About" }]} lines={["Technology", "should work in", "the real world."]}
        lead="SHRY brings software development, systems integration, AI automation and ongoing support together, so businesses have one technology partner instead of several vendors."
      />
      <Light>
      <Section id="approach" title="Built around your business." lead="We started SHRY because most businesses don't need more software. They need the right software, connected to the tools they use every day and backed by people who keep it working.">
        <dl className="rows">
          {PRINCIPLES.map(([t, d]) => <div key={t} className="grid gap-x-12 gap-y-2 py-7 lg:grid-cols-12"><dt className="t3 lg:col-span-6">{t}</dt><dd className="text-[1.08rem] leading-relaxed text-mute lg:col-span-6">{d}</dd></div>)}
        </dl>
      </Section>
      <section id="founder" aria-labelledby="founder-h" className="wrap grid items-end gap-x-12 gap-y-8 lg:grid-cols-12">
        <img src="/team/shreyansh.webp" width={900} height={1187} alt={FOUNDER.name} loading="lazy" decoding="async" className="aspect-[4/5] h-auto w-full rounded-[clamp(16px,2vw,28px)] object-cover object-top lg:col-span-5" />
        <div className="lg:col-span-7">
          <blockquote className="t2 !text-[clamp(1.8rem,3.4vw,3.3rem)] !leading-[1.05]">&ldquo;{FOUNDER.quote}&rdquo;</blockquote>
          <h2 id="founder-h" className="t4 mt-8">{FOUNDER.name}</h2>
          <p className="text-mute">{FOUNDER.role}</p>
          <p className="mt-5 max-w-[36rem] leading-relaxed text-mute">{FOUNDER.tagline}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">{socials.map((s) => <li key={s.label}><a className="link" href={s.href} {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{s.label}</a></li>)}</ul>
        </div>
      </section>
      <TeamSection full title="The core team." lead="Software development, practical AI engineering and interface design, working as one unit." />
      <Section id="sectors" tight title="Industries we've worked in.">
        <ul className="t3 flex flex-wrap gap-x-[0.5em] gap-y-1">{SECTORS.map((s, i) => <li key={s}>{s}{i < SECTORS.length - 1 && ","}</li>)}</ul>
      </Section>
      </Light>
      <CTA title="Have a project in mind?" text="A business website, custom software, AI automation or ongoing support: tell us what your business needs." label="Discuss your project" />
    </>
  );
}
