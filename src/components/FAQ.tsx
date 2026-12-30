import type { QA } from "@/content/faq";
import { JsonLd } from "@/components/JsonLd";
import { Title } from "@/components/Title";

/** Questions list with the open answer set large beside it (below it on small screens). */
export function FAQ({ items, title = "Questions, answered" }: { items: QA[]; title?: string }) {
  return (
    <section aria-labelledby="faq-h" className="wrap space">
      <h2 id="faq-h" className="t2"><Title>{title}</Title></h2>
      <div className="faq mt-10 md:mt-16">
        {items.map((it, i) => (
          <details key={it.q} name="faq" open={i === 0}>
            <summary className="flex items-center gap-5 border-t border-line py-[1.15rem]"><span aria-hidden className="pip" /><h3 className="t4">{it.q}</h3></summary>
            <p className="answer max-lg:pb-7 max-lg:pl-10 max-lg:text-[1.08rem] max-lg:leading-relaxed max-lg:text-mute lg:font-display lg:text-[clamp(1.6rem,2.5vw,2.5rem)] lg:font-medium lg:leading-[1.18] lg:tracking-[-0.025em]">{it.a}</p>
          </details>
        ))}
      </div>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) }} />
    </section>
  );
}
