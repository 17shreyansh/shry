import type { QA } from "@/content/faq";
import { JsonLd } from "@/components/JsonLd";
import { Title } from "@/components/Title";

export function FAQ({ items, title = "Questions, answered." }: { items: QA[]; title?: string }) {
  return (
    <section aria-labelledby="faq-h" className="wrap space grid gap-x-12 gap-y-10 lg:grid-cols-12">
      <h2 id="faq-h" className="t2 max-w-[10ch] lg:col-span-5"><Title>{title}</Title></h2>
      <div className="faq rows lg:col-span-7">
        {items.map((it) => (
          <details key={it.q} name="faq">
            <summary className="flex items-center justify-between gap-6 py-5"><h3 className="t4">{it.q}</h3><span aria-hidden className="mark" /></summary>
            <p className="max-w-[40rem] pb-6 leading-relaxed text-mute">{it.a}</p>
          </details>
        ))}
      </div>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) }} />
    </section>
  );
}
