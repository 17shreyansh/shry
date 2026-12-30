"use client";

import * as React from "react";
import Link from "next/link";
import { gsap, has3D } from "@/lib/gsap";
import { clamp, drive, input, OBJECTS, world } from "@/gl/world";
import { SERVICE_ROWS } from "@/components/Services";

/** Four services, four objects. Scroll swaps them, dragging spins them, and the stage ends as a framed card. */
export function ServiceScene() {
  const root = React.useRef<HTMLElement>(null);
  const [i, setI] = React.useState(0);

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = { f: 0, inset: 0, side: 1 };
    const tl = gsap.timeline({ onUpdate: () => setI(s.side < 0.85 ? 4 : clamp(Math.round(s.f), 0, 3)), scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
    tl.to({}, { duration: 0.4 });
    for (let k = 1; k < 4; k++) tl.to(s, { f: k, duration: 0.8, ease: "power2.inOut" }).to({}, { duration: 0.55 });
    tl.to(s, { side: 0, duration: 0.7, ease: "power2.inOut" }).to(s, { inset: 1, duration: 0.9, ease: "power2.inOut" }, "<0.15").to({}, { duration: 0.15 });
    const off = drive(el, ({ r, vh, wide, narrow }) => {
      const enter = clamp(r.top / vh, -1, 1), out = Math.min(0, r.bottom - vh);
      Object.assign(world.wave, { y: -0.07, a: 0.1 + (1 - s.side) * 0.12, w: 0.36, glow: 1 });
      OBJECTS.forEach((n, k) => {
        const d = s.f - k, on = clamp(1.18 - Math.abs(d) * 1.5) * clamp(1.2 - Math.max(0, enter) * 1.5);
        if (on <= 0) return;
        Object.assign(world.obj[n], { on, x: narrow ? 0 : wide * 0.21 * s.side, y: (narrow ? 2 * s.side : 0) - Math.max(0, enter) * 6 + d * 3, s: ({ blocks: 1.42, links: 0.92, gyro: 1.62, rods: 1.5 }[n]) * (narrow ? Math.min(0.62, wide / 9) : 1) * (0.88 + 0.12 * s.side), p: k === 0 ? clamp(1.35 - Math.max(0, enter) * 1.7) : on });
      });
      if (s.inset > 0) world.frame.inset = s.inset;
      if (out < 0) world.frame.top = out;
    });
    let px = 0, py = 0, down = false;
    const dn = (e: PointerEvent) => { if ((e.target as Element).closest("a")) return; down = true; px = e.clientX; py = e.clientY; };
    const mv = (e: PointerEvent) => { if (!down) return; input.spinY += (e.clientX - px) * 0.004; input.spinX += e.pointerType === "touch" ? 0 : (e.clientY - py) * 0.003; px = e.clientX; py = e.clientY; };
    const up = () => { down = false; };
    el.addEventListener("pointerdown", dn); window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => { off(); tl.scrollTrigger?.kill(); tl.kill(); el.removeEventListener("pointerdown", dn); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  }, []);

  return (
    <section ref={root} id="services" className="dark scene grab select-none" style={{ "--len": "640svh" } as React.CSSProperties} aria-label="Services" data-frame>
      <div className="pin">
        <div className="wrap h-full [.gl_&]:relative">
          {SERVICE_ROWS.map((r, k) => (
            <article key={r.href} className="cap mb-16 max-w-[34rem] md:top-1/2 md:w-[44%] cap-mid [.gl_&]:mb-0 [.gl_&]:max-md:inset-x-[var(--gutter)] [.gl_&]:max-md:bottom-[7svh]" data-on={i === k ? "true" : i > k ? "past" : "false"}>
              <h2 className="t1 !text-[clamp(2.5rem,5.2vw,5.6rem)]">{r.name}</h2>
              <p className="lead mt-5">{r.line}</p>
              <p className="soft mt-3 leading-relaxed max-md:hidden">{r.items.join(", ")}</p>
              <Link href={r.href} className="btn btn-line mt-8">{r.cta}</Link>
            </article>
          ))}
          <p className="soft only-gl absolute bottom-[4svh] right-[var(--gutter)] text-[0.95rem] transition-opacity max-md:!hidden" style={{ opacity: i < 4 ? 1 : 0 }}>Drag to spin</p>
        </div>
      </div>
    </section>
  );
}
