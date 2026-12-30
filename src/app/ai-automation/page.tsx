import type { Metadata } from "next";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { Steps } from "@/components/Steps";
import { Workflow } from "@/components/Workflow";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { AI_PAGE } from "@/content/services";
import { AI_FAQ } from "@/content/faq";

export const metadata: Metadata = {
  title: "AI Automation & Workflow Integration Services",
  description:
    "Practical AI integrations and business workflow automation that eliminate repetitive manual tasks while keeping your team firmly in control.",
  alternates: { canonical: "/ai-automation" },
};

export default function Page() {
  return (
    <>
      <JsonLd data={{ "@type": "Service", name: "AI Automation & Workflow Integration", description: metadata.description, provider: { "@type": "Organization", name: "SHRY", url: "https://shry.in/" }, areaServed: { "@type": "Country", name: "India" } }} />
      <PageHero exhibit="rods" path="/ai-automation" crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "AI & Automation" }]} lines={["Less repetitive", "work, better", "systems."]} lead="We use AI where it genuinely helps: on frequent, consistent, tedious work, inside the software you already use." />
      <Light>
      <Section id="loop" title="A person stays in the loop." lead="Automation does the repetitive part. Someone on your team approves anything that matters before it goes out.">
        <Workflow />
      </Section>
      <Section id="examples" tight title="Four places to start.">
        <ul className="rows">
          {AI_PAGE.examples.map((e) => (
            <li key={e.title} className="grid gap-x-12 gap-y-4 py-8 lg:grid-cols-12">
              <h3 className="t4 lg:col-span-4">{e.title}</h3>
              <p className="leading-relaxed text-mute lg:col-span-4">{e.how}</p>
              <p className="leading-relaxed lg:col-span-4">{e.person}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="approach" tight title="How we introduce it.">
        <Steps items={AI_PAGE.steps} />
      </Section>
      <Section id="limits" tight title="What we won't do.">
        <ul className="rows">{AI_PAGE.wont.map((w) => <li key={w} className="t3 py-7">{w}</li>)}</ul>
      </Section>
      <Section id="ahead" tight title="Where this could go." lead="Longer term, we'd like to build a platform that coordinates AI agents on behalf of businesses. That's a direction we're working toward, not a product you can buy today. What we offer now is the practical work above." />
      <div className="[&>section]:!pt-0"><FAQ items={AI_FAQ} /></div>
      </Light>
      <CTA topic="AI & automation" title="Have a repetitive process?" text="Describe it and we'll tell you honestly whether automation or AI is worth it." />
    </>
  );
}
