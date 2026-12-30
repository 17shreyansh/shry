"use client";

import * as React from "react";
import Link from "next/link";
import { gsap, has3D } from "@/lib/gsap";
import { clamp, curve, drive, world } from "@/gl/world";

const LAYERS = [
  { name: "Interface", text: "The screens your customers and staff touch. Designed first, because that's what people judge." },
  { name: "Logic", text: "The rules of your business, written down once and followed every time." },
  { name: "Data", text: "Every order, payment and customer in one place, backed up and yours." },
  { name: "Foundation", text: "Hosting, security and updates, looked after long after launch day." },
];

/** Scroll story: light rises, reveals a blueprint, scans it into a real phone, then opens it up. */
export function Hero() {
  const root = React.useRef<HTMLElement>(null);
  const copy = React.useRef<HTMLDivElement>(null);
  const [cap, setCap] = React.useState(0);
  const [layer, setLayer] = React.useState(0);
  const hover = React.useRef(-1);
  const active = React.useRef(-1);

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = { glow: 0, wy: 0.02, wa: 0.17, ww: 0.36, plan: 0, on: 0, scan: -0.05, draw: 0, rx: -1.05, ry: 0, s: 2.9, y: -9, x: 0, open: 0, gone: 0 };
    const intro = gsap.fromTo(s, { glow: 0 }, { glow: 1, duration: 2.2, ease: "power2.out", delay: 0.2 });
    const rise = gsap.from(copy.current!.querySelectorAll("[data-in]"), { y: 34, opacity: 0, filter: "blur(10px)", duration: 1.3, ease: "power3.out", stagger: 0.09, clearProps: "all" });
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 },
      onUpdate: () => {
        const p = tl.progress();
        setCap(p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.585 ? 2 : 3);
        const i = clamp(Math.floor((p - 0.66) / 0.07), 0, 3);
        if (hover.current < 0) setLayer(i);
        active.current = p > 0.62 && p < 0.95 ? i : -1;
      },
    });
    tl.to(s, { wy: 1.3, duration: 30, ease: "power1.in" }, 2)
      .to(s, { wa: 0.46, ww: 0.42, duration: 14, ease: "sine.out" }, 3)
      .to(s, { plan: 1, duration: 10 }, 5).set(s, { on: 1 }, 4)
      .to(s, { s: 1.66, y: -0.15, rx: 0, duration: 27, ease: "power2.out" }, 7)
      .to(s, { draw: 1, duration: 20 }, 12)
      .to(s, { scan: 1.1, duration: 16, ease: "sine.inOut" }, 39)
      .to(s, { plan: 0, duration: 11 }, 43)
      .set(s, { gone: 1 }, 32)
      .set(s, { wy: -0.42, wa: 0.1, ww: 0.36 }, 57)
      .to(s, { wy: -0.07, duration: 9, ease: "power2.out" }, 58)
      .to(s, { ry: -0.72, rx: 0.2, s: 1.24, x: 1, y: 0, duration: 11, ease: "power2.inOut" }, 57)
      .to(s, { open: 1, duration: 13, ease: "power3.inOut" }, 60)
      .to(s, { ry: -0.98, rx: 0.12, duration: 20 }, 73)
      .to(s, { open: 0, ry: -0.35, duration: 7, ease: "power2.in" }, 94)
      .to({}, { duration: 1 }, 101);

    const off = drive(el, ({ r, vh, wide, narrow, t }) => {
      const out = clamp((vh - r.bottom) / vh) * 10;
      Object.assign(world.wave, { y: s.wy, a: s.wa, w: s.ww, glow: s.glow, plan: s.plan });
      const fit = Math.min(1, wide / 3.6);
      Object.assign(world.phone, {
        on: s.on, scan: s.scan, draw: s.draw, rx: s.rx, ry: s.ry, open: s.open,
        s: s.s * fit * (narrow ? 0.84 - s.x * 0.14 : 1), x: narrow ? 0 : s.x * Math.min(wide * 0.2, 3.6), y: s.y + out + (narrow ? 1.05 + s.x : 0),
        focus: hover.current >= 0 ? hover.current : active.current,
      });
      // the rising light wipes the headline away
      const c = copy.current;
      if (c && !s.gone) {
        const pts = ["0% 0%", "100% 0%"];
        for (let i = 20; i >= 0; i--) pts.push(`${i * 5}% ${((1 - curve(i / 20, t)) * 100).toFixed(2)}%`);
        c.style.clipPath = `polygon(${pts.join(",")})`; c.style.visibility = "visible";
      } else if (c) c.style.visibility = "hidden";
    });
    return () => { off(); intro.kill(); rise.revert(); tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);

  const on = (i: number) => (cap === i ? "true" : cap > i ? "past" : "false");

  return (
    <section ref={root} className="dark scene" style={{ "--len": "680svh" } as React.CSSProperties} aria-label="Introduction">
      <div className="pin">
        <div ref={copy} className="flex min-h-[70svh] flex-col items-center justify-center px-[var(--gutter)] pb-[9svh] text-center [.gl_&]:absolute [.gl_&]:inset-0">
          <h1 data-in className="t0 max-w-[17ch]">We engineer the software businesses run on.</h1>
          <p data-in className="lead mt-7 !max-w-[31rem]">Websites, apps, SaaS and AI automation. Designed, built and kept running by one senior team.</p>
          <div data-in className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn">Start a project</Link>
            <Link href="#planner" className="btn btn-line">Plan your idea</Link>
          </div>
        </div>

        <div className="wrap [.gl_&]:contents">
          <div className="cap mt-10 max-w-[21rem] md:bottom-[13svh] md:left-[var(--edge)] [.gl_&]:max-md:inset-x-[var(--gutter)] [.gl_&]:max-md:bottom-[5svh] [.gl_&]:mt-0" data-on={on(1)}>
            <h2 className="t2">First, a drawing.</h2>
            <p className="lead mt-3">Every screen and every step is planned with you before a line of code exists.</p>
          </div>
          <div className="cap mt-10 max-w-[21rem] md:bottom-[13svh] md:right-[var(--edge)] [.gl_&]:max-md:inset-x-[var(--gutter)] [.gl_&]:max-md:bottom-[5svh] [.gl_&]:mt-0" data-on={on(2)}>
            <h2 className="t2">Then, the real thing.</h2>
            <p className="lead mt-3">Working software you can hold and use at each stage, not a reveal at the end.</p>
          </div>
          <div className="cap mt-10 max-w-[27rem] md:left-[var(--edge)] md:top-1/2 md:w-[36vw] cap-mid [.gl_&]:max-md:inset-x-[var(--gutter)] [.gl_&]:max-md:bottom-[4svh] [.gl_&]:mt-0" data-on={on(3)}>
            <h2 className="t2 mb-6 max-md:!text-[1.9rem]">We build every layer.</h2>
            <div className="border-b border-white/15">
              {LAYERS.map((l, i) => (
                <div key={l.name} className="layer-row max-md:!py-2.5" data-on={layer === i} onPointerEnter={() => { hover.current = i; setLayer(i); }} onPointerLeave={() => { hover.current = -1; }}>
                  <h3 className="t4">{l.name}</h3><p><span>{l.text}</span></p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
