"use client";

import * as React from "react";
import { has3D } from "@/lib/gsap";
import { clamp, drive, takeScene, world } from "@/gl/world";
import type { QA } from "@/content/faq";
import { JsonLd } from "@/components/JsonLd";

/** Questions beside the pin board. Each one you open presses its own sign into the pins. */
export function FaqStage({ items, signs }: { items: QA[]; signs: string[] }) {
  const root = React.useRef<HTMLElement>(null);
  const slot = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(0);
  const sign = React.useRef(signs[0]);
  sign.current = open < 0 ? "?" : signs[open] ?? "?";

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    return drive(el, ({ r, vh, vw, wide, narrow }) => {
      if (r.top > vh * 0.995 || r.bottom <= 0) return;
      if (r.top > 0 && world.people.on > 0) return;
      takeScene();
      const b = slot.current!.getBoundingClientRect(), k = Math.min(narrow ? 0.62 : 1.16, ((b.width / vw) * wide) / 5.5), on = clamp((vh * 0.95 - b.top) / (vh * 0.6)) * clamp(b.bottom / (vh * 0.35));
      world.glyph = sign.current;
      Object.assign(world.obj.pins, { on: Math.max(0.001, on), x: ((b.left + b.width / 2) / vw - 0.5) * wide, y: (0.5 - (b.top + b.height / 2) / vh) * 10, s: k, p: 0.35 + on * 0.65, pose: [-0.06, -0.34, 0] });
      Object.assign(world.fx, { shadow: 1, bloom: 0.7 });
    });
  }, []);

  return (
    <section ref={root} aria-labelledby="faq-h" className="dark" data-ground="dark">
      <div className="wrap space faq-stage">
        <div>
          <h2 id="faq-h" className="t1">Ask us anything</h2>
          <div className="mt-8 border-b border-white/15 md:mt-12">
            {items.map((it, i) => (
              <div key={it.q} className="border-t border-white/15">
                <h3><button type="button" aria-expanded={open === i} aria-controls={`q${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="t4 flex w-full items-center gap-5 py-[1.15rem] text-left transition-colors hover:text-lime"><span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-full transition-[background-color,box-shadow] duration-300 ${open === i ? "bg-lime shadow-[0_0_0_4px_rgb(191_234_90/0.22)]" : "bg-white/25"}`} />{it.q}</button></h3>
                <div id={`q${i}`} className={`grid transition-[grid-template-rows] duration-500 ease-out ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="overflow-hidden"><p className="soft max-w-[36rem] pb-6 pl-[1.9rem] text-[1.08rem] leading-relaxed">{it.a}</p></div></div>
              </div>
            ))}
          </div>
        </div>
        <div className="pins-col"><div ref={slot} className="pins-slot" aria-hidden /></div>
      </div>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) }} />
    </section>
  );
}
