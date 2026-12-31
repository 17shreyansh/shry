import Script from "next/script";
import { Film } from "@/components/Film";
import { Planner } from "@/components/Planner";
import { Team } from "@/components/Team";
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
      <Team />
      <FaqStage items={GENERAL_FAQ} signs={["?", "\u2192", "\u20B9", "+", "{ }", "\u00A9", "\u221E", "AI"]} />
      <CTA />
      <Script src="https://cdn.leadora.in/l.js" data-site="ls_gyO7TLhGKhDHXE8B" strategy="lazyOnload" />
    </>
  );
}
