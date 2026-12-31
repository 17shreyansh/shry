import Script from "next/script";
import Link from "next/link";
import { Film } from "@/components/Film";
import { Planner } from "@/components/Planner";
import { TeamSection } from "@/components/TeamSection";
import { Crew } from "@/components/Crew";
import { FaqStage } from "@/components/FaqStage";
import { CTA } from "@/components/CTA";
import { GENERAL_FAQ } from "@/content/faq";

export default function Page() {
  return (
    <>
      <Film />
      <section id="planner" aria-labelledby="planner-h" className="on-lime" data-ground="clear">
        <div className="wrap space"><Planner /></div>
      </section>
      <div className="still light on-dark" data-ground="dark">
        <TeamSection title="You talk to the people who build it" lead={<>A small team, with no account managers in between. <Link className="link text-white" href="/about">More about us</Link></>} />
      </div>
      <div className="only-gl"><Crew /></div>
      <FaqStage items={GENERAL_FAQ} signs={["?", "\u2192", "\u20B9", "+", "{ }", "\u00A9", "\u221E", "AI"]} />
      <CTA />
      <Script src="https://cdn.leadora.in/l.js" data-site="ls_gyO7TLhGKhDHXE8B" strategy="lazyOnload" />
    </>
  );
}
