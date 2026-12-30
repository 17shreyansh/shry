"use client";

import * as React from "react";
import Link from "next/link";
import { localBlueprint, type Blueprint } from "@/lib/blueprint";

const EXAMPLES = [
  "A booking app for my salon chain with WhatsApp reminders",
  "Inventory and billing software for a building-materials dealer",
  "Automate replies to website enquiries for my clinic",
];

/** "Describe your idea, get a first plan". Rule-based and instant; runs in the browser. */
export function Planner() {
  const [idea, setIdea] = React.useState("");
  const [plan, setPlan] = React.useState<{ idea: string; b: Blueprint } | null>(null);
  const [error, setError] = React.useState("");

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
      <form onSubmit={(e) => { e.preventDefault(); run(idea); }}>
        <label htmlFor="idea" className="sr-only">What do you want to build?</label>
        <div className="rounded-[clamp(18px,2vw,28px)] bg-card p-3 ring-1 ring-[#aeb6c8] transition-shadow focus-within:shadow-[0_0_0_5px_rgb(61_107_255/0.18),0_30px_80px_-30px_rgb(43_80_240/0.55)] focus-within:ring-[#2b50f0] md:p-4">
          <textarea
            id="idea" rows={2} value={idea} maxLength={800} aria-describedby="idea-err"
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); run(idea); } }}
            placeholder="A booking app for my salon chain…"
            className="t3 block w-full resize-none bg-transparent p-3 !font-medium outline-none placeholder:text-[#69728a]"
          />
          <div className="flex justify-end"><button type="submit" className="btn max-sm:w-full">Plan it</button></div>
        </div>
        <p id="idea-err" role="alert" className="mt-3 text-[#9b2c1a] empty:hidden">{error}</p>
      </form>
      <div className="mt-5 flex flex-wrap gap-2">
        {EXAMPLES.map((x) => <button key={x} type="button" className="chip" onClick={() => { setIdea(x); run(x); }}>{x}</button>)}
      </div>

      <div aria-live="polite">
        {b && (
          <div className="mt-14">
            <h3 className="t3">{b.title}, about {total} weeks</h3>
            <ol className="mt-7 flex flex-col gap-1.5 md:flex-row">
              {b.phases.map((p) => (
                <li key={p.name} className="min-w-0 tilt rounded-2xl bg-ink p-5 text-white" style={{ flex: `${p.weeks + 2} 1 0%` }}>
                  <p className="font-semibold">{p.name}</p>
                  <p>{p.weeks} {p.weeks === 1 ? "week" : "weeks"}</p>
                  <p className="mt-3 text-[0.95rem] leading-snug text-white/75">{p.deliverable}</p>
                </li>
              ))}
            </ol>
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
