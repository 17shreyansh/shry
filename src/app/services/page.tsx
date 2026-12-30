import type { Metadata } from "next";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { ServiceRows } from "@/components/Services";
import { FAQ } from "@/components/FAQ";
import { CTA } from "@/components/CTA";
import { GENERAL_FAQ } from "@/content/faq";

export const metadata: Metadata = {
  title: "Technology Services — Websites, Software & Automation",
  description:
    "End-to-end technology services: website development, custom software, workflow automation, API integrations and ongoing technical maintenance.",
  alternates: { canonical: "/services" },
};

export default function Page() {
  return (
    <>
      <PageHero exhibit="blocks" path="/services" crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]} lines={["Build it.", "Connect it.", "Keep it running."]} lead="One technology partner for the whole life of your systems: the first version, the connections between tools, and day-to-day maintenance." />
      <Light>
      <section aria-label="Services" className="wrap pt-[var(--space)]"><ServiceRows /></section>
      <FAQ items={GENERAL_FAQ} />
      </Light>
      <CTA />
    </>
  );
}
