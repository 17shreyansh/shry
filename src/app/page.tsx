import Script from "next/script";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { WorkGallery } from "@/components/WorkGallery";
import { ServiceScene } from "@/components/ServiceScene";
import { Light } from "@/components/Light";
import { Section } from "@/components/Section";
import { Steps } from "@/components/Steps";
import { Planner } from "@/components/Planner";
import { TeamSection } from "@/components/TeamSection";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { GENERAL_FAQ } from "@/content/faq";
import { PROCESS_PAGE } from "@/content/services";

export default function Page() {
  return (
    <>
      <Hero />
      <WorkGallery />
      <ServiceScene />
      <Light>
        <Section id="process" title="Four steps, no surprises." lead={<>You agree the scope and cost in writing before work starts. <Link className="link text-ink" href="/process">See what happens at each step</Link></>}>
          <Steps items={PROCESS_PAGE.map((p) => ({ title: p.title, text: p.lead }))} />
        </Section>
        <Section id="planner" tight title="Describe your idea, get a first plan." lead="Modules, phases, timeline and stack, the way our team would start scoping it. Instant, free, no sign-up.">
          <Planner />
        </Section>
        <div className="[&>section]:!pt-0">
          <TeamSection title="You talk to the people who build it." lead={<>A small team, with no account managers in between. <Link className="link text-ink" href="/about">More about us</Link></>} />
          <FAQ items={GENERAL_FAQ} title="Common questions." />
        </div>
      </Light>
      <CTA />
      <Script src="https://cdn.leadora.in/l.js" data-site="ls_gyO7TLhGKhDHXE8B" strategy="lazyOnload" />
    </>
  );
}
