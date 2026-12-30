import type { Metadata } from "next";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { WorkGrid } from "@/components/Work";
import { Section } from "@/components/Section";
import { CTA } from "@/components/CTA";
import { SECTORS } from "@/content/site";

export const metadata: Metadata = {
  title: "Client Work & Case Studies — Software & Websites",
  description:
    "Case studies of software built by SHRY: MyCloudPG accommodation management, the Nirmanveda construction-materials app, and Leadora (an Affobe Digitals product built by Shreyansh).",
  alternates: { canonical: "/work" },
};

export default function Page() {
  return (
    <>
      <PageHero exhibit="phone" path="/work" crumbs={[{ label: "Home", href: "/" }, { label: "Work" }]} lines={["Real software,", "shipped."]} lead="Products we designed, built and launched. Each one is running in production today." />
      <Light>
      <section aria-label="Projects" className="wrap pt-[var(--space)]"><WorkGrid /></section>
      <Section id="sectors" title="Sectors we know." lead="Every business is different, so we start by learning how yours works.">
        <ul className="flex flex-wrap gap-x-[0.5em] gap-y-1 t3">{SECTORS.map((s, i) => <li key={s}>{s}{i < SECTORS.length - 1 && ","}</li>)}</ul>
      </Section>
      </Light>
      <CTA title="Your product could be next." />
    </>
  );
}
