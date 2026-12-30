import type { Metadata } from "next";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { Title } from "@/components/Title";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { PROCESS_PAGE } from "@/content/services";
import { PROCESS_FAQ } from "@/content/faq";

export const metadata: Metadata = {
  title: "Our Development Process — How Projects Run",
  description:
    "How a SHRY project runs: Understand the problem, Plan the solution, Build and connect systems, Support and improve continuously.",
  alternates: { canonical: "/process" },
};

export default function Page() {
  return (
    <>
      <PageHero exhibit="track" path="/process" crumbs={[{ label: "Home", href: "/" }, { label: "Process" }]} lines={["Four steps.", "No surprises."]} lead="You always know what's happening, what you'll get and what we need from you." />
      <Light>
      <ol className="wrap pt-[var(--space)]">
        {PROCESS_PAGE.map((p, n) => (
          <li key={p.title} className={`relative border-l-[1.5px] pb-16 pl-8 last:pb-0 md:pb-28 md:pl-16 ${n === PROCESS_PAGE.length - 1 ? "border-transparent" : "border-ink"}`}>
            <span aria-hidden className="absolute -left-[15.5px] top-1 h-[30px] w-[30px] rounded-full border-[5px] border-ink bg-lime md:-left-[22.5px] md:h-11 md:w-11" />
            <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-5"><h2 className="t2"><Title>{`${p.title}.`}</Title></h2><p className="lead mt-4">{p.lead}</p></div>
              <dl className="rows lg:col-span-7">
                {[["What happens", p.happens], ["What you get", p.get], ["What we need from you", p.need]].map(([k, v]) => (
                  <div key={k} className="grid gap-1 py-5 md:grid-cols-[12rem_1fr] md:gap-8"><dt className="font-medium">{k}</dt><dd className="leading-relaxed text-mute">{v}</dd></div>
                ))}
              </dl>
            </div>
          </li>
        ))}
      </ol>
      <FAQ items={PROCESS_FAQ} />
      </Light>
      <CTA />
    </>
  );
}
