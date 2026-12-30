import Script from "next/script";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { WorkGallery } from "@/components/WorkGallery";
import { ServiceScene } from "@/components/ServiceScene";
import { Light } from "@/components/Light";
import { Section } from "@/components/Section";
import { ProcessScene } from "@/components/ProcessScene";
import { Planner } from "@/components/Planner";
import { TeamSection } from "@/components/TeamSection";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { GENERAL_FAQ } from "@/content/faq";

export default function Page() {
  return (
    <>
      <Hero />
      <WorkGallery />
      <ServiceScene />
      <ProcessScene />
      <Light>
        <Section id="planner" title="Describe your idea, get a first plan." lead="Modules, phases, timeline and stack, the way our team would start scoping it. Instant, free, no sign-up.">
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
