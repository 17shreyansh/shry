import Link from "next/link";
import { SITE } from "@/content/site";

/** Closing lime field. The footer continues it, so every page ends on the same ground. */
export function CTA({
  title = "Have something important to build?",
  text = "Tell us what your business needs. We'll help you understand the right technical approach.",
  topic, label = "Discuss a project",
}: { title?: string; text?: string; topic?: string; label?: string }) {
  return (
    <section aria-labelledby="cta-h" className="on-lime bg-lime">
      <div className="wrap space">
        <h2 id="cta-h" className="t1 max-w-[14ch]">{title}</h2>
        <div className="mt-10 grid items-end gap-8 md:mt-14 lg:grid-cols-12">
          <p className="max-w-[34rem] text-[1.2rem] leading-relaxed lg:col-span-6">{text}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 lg:col-span-6 lg:justify-end">
            <a className="link text-[1.05rem]" href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <Link className="btn" href={topic ? `/contact?topic=${encodeURIComponent(topic)}` : "/contact"}>{label}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
