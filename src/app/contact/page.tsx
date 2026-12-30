import type { Metadata } from "next";
import { Suspense } from "react";
import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact SHRY — Discuss Your Project",
  description:
    "Get in touch with SHRY to discuss website development, custom software, AI automation, or ongoing technical support for your business.",
  alternates: { canonical: "/contact" },
};

const NEXT = ["You send us a few details.", "We reply to arrange a conversation.", "We follow with a written summary and a suggested approach."];

export default function Page() {
  return (
    <>
      <PageHero exhibit="links" path="/contact" crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]} lines={["Tell us what", "you need."]} lead="A few lines is plenty. We'll help you understand the right technical approach." />
      <Light>
      <div className="wrap grid gap-x-12 gap-y-16 space lg:grid-cols-12">
        <div className="lg:col-span-7"><Suspense fallback={null}><ContactForm /></Suspense></div>
        <aside className="lg:col-span-4 lg:col-start-9">
          <h2 className="t4">What happens next</h2>
          <ol className="mt-6">
            {NEXT.map((t) => (
              <li key={t} className="relative border-l-[1.5px] border-ink pb-7 pl-7 leading-relaxed last:border-transparent last:pb-0">
                <span aria-hidden className="absolute -left-[8.5px] top-1 h-4 w-4 rounded-full border-[5px] border-ink bg-lime" />{t}
              </li>
            ))}
          </ol>
          <h2 className="t4 mt-14">Prefer to talk?</h2>
          <ul className="mt-4 space-y-2 text-[1.1rem]">
            {SITE.email && <li><a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>}
            {SITE.phone && <li><a className="link" href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>}
            {SITE.location && <li>{SITE.location}</li>}
          </ul>
          <p className="mt-5 text-mute">{SITE.reach}</p>
        </aside>
      </div>
      </Light>
    </>
  );
}
