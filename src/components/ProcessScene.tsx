"use client";

import * as React from "react";
import Link from "next/link";
import { gsap, has3D } from "@/lib/gsap";
import { clamp, drive, world } from "@/gl/world";
import { PROCESS_PAGE } from "@/content/services";

/** The logo's dot rolls down a marble run with a gate at each step. The stage then shrinks into a card. */
export function ProcessScene() {
  const root = React.useRef<HTMLElement>(null);
  const [i, setI] = React.useState(0);
  const last = PROCESS_PAGE.length - 1;

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = { p: -0.3, inset: 0, side: 1 };
    const tl = gsap.timeline({ onUpdate: () => setI(s.side < 0.85 ? last + 1 : clamp(Math.floor(s.p + 0.35), 0, last)), scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
    tl.to(s, { p: 0.06, duration: 0.4, ease: "power1.out" }).to({}, { duration: 0.25 });
    for (let k = 1; k <= last; k++) tl.to(s, { p: k + 0.06, duration: 1, ease: "power1.inOut" }).to({}, { duration: 0.35 });
    tl.to(s, { side: 0, duration: 0.7, ease: "power2.inOut" }).to(s, { p: last + 0.55, inset: 1, duration: 0.9, ease: "power2.inOut" }, "<0.15").to({}, { duration: 0.15 });
    const off = drive(el, ({ r, vh, wide, narrow }) => {
      const enter = Math.max(0, clamp(r.top / vh, -1, 1)), out = Math.min(0, r.bottom - vh);
      Object.assign(world.wave, { y: -0.07, a: 0.1 + (1 - s.side) * 0.1, w: 0.36, glow: 1 });
      Object.assign(world.track, { on: clamp(1.25 - enter * 1.5), p: s.p - enter * 0.5, x: narrow ? 0 : wide * 0.2 * s.side, y: (narrow ? 1.9 * s.side : -0.1) - enter * 5, s: narrow ? Math.min(0.62, wide / 9) : 1.12 });
      if (s.inset > 0) world.frame.inset = s.inset;
      if (out < 0) world.frame.top = out;
    });
    return () => { off(); tl.scrollTrigger?.kill(); tl.kill(); };
  }, [last]);

  return (
    <section ref={root} id="process" className="dark scene" style={{ "--len": "620svh" } as React.CSSProperties} aria-labelledby="process-h" data-frame>
      <div className="pin">
        <div className="wrap h-full [.gl_&]:relative">
          <div aria-hidden className="only-gl absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-void via-void/90 to-transparent transition-opacity duration-500 md:!hidden" style={{ opacity: i > last ? 0 : 1 }} />
          <p id="process-h" className="t4 top-24 mb-10 [.gl_&]:max-md:sr-only transition-opacity duration-500 [.gl_&]:absolute" style={{ opacity: i > last ? 0 : 1 }}>Four steps, no surprises</p>
          {PROCESS_PAGE.map((p, k) => (
            <article key={p.title} className="cap cap-mid mb-16 max-w-[34rem] md:top-1/2 md:w-[44%] [.gl_&]:mb-0 [.gl_&]:max-md:inset-x-[var(--gutter)] [.gl_&]:max-md:bottom-[7svh]" data-on={i === k ? "true" : i > k ? "past" : "false"}>
              <h2 className="t1 !text-[clamp(2.5rem,5.2vw,5.6rem)]">{p.title}</h2>
              <p className="lead mt-5">{p.lead}</p>
              <p className="mt-6 max-w-[30rem] border-t border-white/15 pt-5 leading-relaxed"><span className="soft">You get </span>{p.get.charAt(0).toLowerCase() + p.get.slice(1)}</p>
              {k === last && <Link href="/process" className="btn btn-line mt-7">See every step in detail</Link>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
