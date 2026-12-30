import Link from "next/link";
import { SITE } from "@/content/site";
import { Closing } from "@/components/Closing";

/** Closing section of every page: back on the dark stage, with the 3D wordmark below. */
export function CTA({
  title = "Have something important to build?",
  text = "Tell us what your business needs. We'll help you understand the right technical approach.",
  topic, label = "Discuss a project",
}: { title?: string; text?: string; topic?: string; label?: string }) {
  return (
    <section aria-labelledby="cta-h" className="dark">
      <div className="wrap flex flex-col items-center pt-[clamp(8rem,20svh,14rem)] text-center">
        <h2 id="cta-h" className="t1 max-w-[15ch]">{title}</h2>
        <p className="lead mt-7">{text}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link className="btn" href={topic ? `/contact?topic=${encodeURIComponent(topic)}` : "/contact"}>{label}</Link>
          <a className="btn btn-line" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>
      </div>
      <Closing />
    </section>
  );
}
