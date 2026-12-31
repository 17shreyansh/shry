"use client";

import * as React from "react";
import Link from "next/link";
import { drive, takeScene, world } from "@/gl/world";
import { has3D } from "@/lib/gsap";
import { localBlueprint, type Blueprint } from "@/lib/blueprint";
import { Sketch } from "@/components/Sketch";

const EXAMPLES = [
  "A booking app for my salon chain with WhatsApp reminders",
  "Inventory and billing software for a building-materials dealer",
  "Automate replies to website enquiries for my clinic",
];

/** "Describe your idea, get a first plan". Rule-based and instant; runs in the browser. */
export function Planner() {
  const [idea, setIdea] = React.useState("");
  const [plan, setPlan] = React.useState<{ idea: string; b: Blueprint } | null>(() => ({ idea: EXAMPLES[0], b: localBlueprint(EXAMPLES[0]) }));
  const [error, setError] = React.useState("");
  const slot = React.useRef<HTMLDivElement>(null);

  // the plan is also a model on the 3D stage: one building per module
  React.useEffect(() => { if (plan) { world.plot.items = plan.b.modules.map((m) => m.name); world.plot.version++; } }, [plan]);
  React.useLayoutEffect(() => {
    const el = slot.current, sec = el?.closest<HTMLElement>("[data-ground]");
    if (!el || !sec || !has3D()) return;
    return drive(sec, ({ r, vh, vw, wide, narrow }) => {
      if (r.top > vh * 0.995 || r.bottom <= 0) return;
      takeScene();
      const b = el.getBoundingClientRect(), k = Math.min(1, (b.width / vw) * wide / (narrow ? 9.4 : 10.6));
      Object.assign(world.bg, { c: "#BFEA5A", k: 1 }); Object.assign(world.split, { c: "#F5F5F0", k: r.bottom < vh ? 1 : 0, y: 1 - r.bottom / vh });
      Object.assign(world.plot, { on: Math.min(1, Math.max(0, (vh * 0.92 - b.top) / (vh * 0.5))), x: ((b.left + b.width / 2) / vw - 0.5) * wide, y: (0.5 - (b.top + b.height / 2) / vh) * 10 - 1.1 * k, s: k });
      Object.assign(world.fx, { shadow: 1, haze: 0 });
    });
  }, []);

  const run = (text: string) => {
    const q = text.trim();
    if (q.length < 8) { setPlan(null); setError("Tell us a little more: one sentence about what you want to build."); return; }
    setError("");
    setPlan({ idea: q, b: localBlueprint(q) });
  };

  const b = plan?.b;
  const total = b ? b.phases.reduce((s, p) => s + p.weeks, 0) : 0;
  const brief = b ? `Project idea: ${plan.idea}\n\nFirst plan: ${b.title}\nModules: ${b.modules.map((m) => m.name).join(", ")}\nRough timeline: ~${total} weeks` : "";

  return (
    <div>
      <div className="planner">
      <div>
      <h2 id="planner-h" className="t1">Describe your idea, watch it get built</h2>
      <p className="lead mb-8 mt-5">Every building is a part of your software. Type a sentence and we lay out the modules, phases and weeks, the way our team would start.</p>
      <form onSubmit={(e) => { e.preventDefault(); run(idea); }}>
        <label htmlFor="idea" className="sr-only">What do you want to build?</label>
        <div className="rounded-[clamp(18px,2vw,28px)] bg-card p-3 ring-1 ring-[#b3b5a9] transition-shadow focus-within:shadow-[0_0_0_5px_#BFEA5A] focus-within:ring-ink md:p-4">
          <textarea
            id="idea" rows={2} value={idea} maxLength={800} aria-describedby="idea-err"
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); run(idea); } }}
            placeholder="A booking app for my salon chain…"
            className="t3 block w-full resize-none bg-transparent p-3 !font-medium outline-none placeholder:text-[#6c6f66]"
          />
          <div className="flex justify-end"><button type="submit" className="btn max-sm:w-full">Plan it</button></div>
        </div>
        <p id="idea-err" role="alert" className="mt-3 text-[#9b2c1a] empty:hidden">{error}</p>
      </form>
      <div className="mt-5 flex flex-wrap gap-2">
        {EXAMPLES.map((x) => <button key={x} type="button" className="chip" onClick={() => { setIdea(x); run(x); }}>{x}</button>)}
      </div>
      </div>
      <div ref={slot} className="plot" aria-hidden />
      </div>

      <div aria-live="polite">
        {b && (
          <div className="mt-10">
            <div className="sheet grid gap-x-10 gap-y-8 p-6 md:p-10 lg:grid-cols-12">
              <div className="still lg:col-span-7"><Sketch key={plan.idea} b={b} /></div>
              <div className="flex flex-col justify-between gap-8 lg:col-span-5 [.gl_&]:grid [.gl_&]:lg:col-span-12 [.gl_&]:lg:grid-cols-2 [.gl_&]:lg:items-center">
                <div><h3 className="t2 !text-[clamp(1.9rem,3.2vw,3.2rem)]">{b.title}</h3><p className="lead mt-3">About {total} weeks from first call to launch</p></div>
                <ol className="space-y-2.5">
                  {b.phases.map((p, i) => {
                    const start = b.phases.slice(0, i).reduce((a, q) => a + q.weeks, 0);
                    return (
                      <li key={p.name}>
                        <div className="flex justify-between gap-4 text-[0.95rem]"><span className="font-medium">{p.name}</span><span className="tabular-nums text-mute">{p.weeks} {p.weeks === 1 ? "week" : "weeks"}</span></div>
                        <div className="mt-1.5 h-3 rounded-full bg-line/60"><div className={`h-3 rounded-full ${i === 1 ? "bg-lime" : "bg-ink"}`} style={{ marginLeft: `${(start / total) * 100}%`, width: `${(p.weeks / total) * 100}%` }} /></div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
            <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h4 className="t4">What it needs</h4>
                <dl className="rows mt-4">
                  {b.modules.map((m) => <div key={m.name} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6"><dt className="font-medium">{m.name}</dt><dd className="text-mute">{m.description}</dd></div>)}
                </dl>
              </div>
              <div className="space-y-8 lg:col-span-4 lg:col-start-9">
                <div><h4 className="t4">Built with</h4><p className="mt-3 leading-relaxed text-mute">{b.stack.join(", ")}</p></div>
                {b.ai.length > 0 && <div><h4 className="t4">Where AI helps</h4><ul className="mt-3 space-y-1.5 leading-relaxed text-mute">{b.ai.map((a) => <li key={a}>{a}</li>)}</ul></div>}
                <div><h4 className="t4">What we&apos;d ask you first</h4><ul className="mt-3 space-y-1.5 leading-relaxed text-mute">{b.questions.map((q) => <li key={q}>{q}</li>)}</ul></div>
              </div>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link className="btn" href={`/contact?topic=${encodeURIComponent("Websites & Software")}&brief=${encodeURIComponent(brief.slice(0, 1500))}`}>Send this plan to SHRY</Link>
              <p className="max-w-[30rem] text-[0.95rem] text-mute">An automated first draft to start the conversation, not a quote. Our team reviews every project personally.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
