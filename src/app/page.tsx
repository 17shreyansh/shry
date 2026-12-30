import Script from "next/script";
import Link from "next/link";
import { Film } from "@/components/Film";
import { Light } from "@/components/Light";
import { Section } from "@/components/Section";
import { Planner } from "@/components/Planner";
import { TeamSection } from "@/components/TeamSection";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { GENERAL_FAQ } from "@/content/faq";

export default function Page() {
  return (
    <>
      <Film />
      <div className="light on-lime" data-ground="light">
        <Section id="planner" title="Describe your idea, get a first plan" lead="Modules, phases, timeline and stack, the way our team would start scoping it. Instant, free, no sign-up.">
          <Planner />
        </Section>
      </div>
      <div className="light on-dark" data-ground="dark">
        <TeamSection title="You talk to the people who build it" lead={<>A small team, with no account managers in between. <Link className="link text-white" href="/about">More about us</Link></>} />
      </div>
      <Light>
        <FAQ items={GENERAL_FAQ} title="Common questions" />
      </Light>
      <CTA />
      <Script src="https://cdn.leadora.in/l.js" data-site="ls_gyO7TLhGKhDHXE8B" strategy="lazyOnload" />
    </>
  );
}
