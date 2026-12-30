"use client";

import * as React from "react";
import Link from "next/link";
import { gsap, has3D } from "@/lib/gsap";
import { PROJECTS } from "@/content/site";
import { credit, Screens } from "@/components/Work";
import { clamp, drive, world } from "@/gl/world";

/** Projects on a curved wall of screens that turns as you scroll. */
export function WorkGallery() {
  const root = React.useRef<HTMLElement>(null);
  const bar = React.useRef<HTMLDivElement>(null);
  const [i, setI] = React.useState(0);
  const n = PROJECTS.length;

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = { f: 0 };
    const tl = gsap.timeline({ onUpdate: () => {
      setI(clamp(Math.round(s.f), 0, n - 1));
      bar.current?.querySelectorAll("i").forEach((b, k) => b.style.setProperty("--v", String(clamp(s.f - k + 1))));
    }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
    tl.to({}, { duration: 0.35 });
    for (let k = 1; k < n; k++) tl.to(s, { f: k, duration: 1, ease: "power2.inOut" }).to({}, { duration: 0.45 });
    const off = drive(el, ({ r, vh }) => {
      const shift = clamp(r.top / vh, -1, 1);
      Object.assign(world.wave, { y: -0.07, a: 0.1, w: 0.36, glow: 1 });
      world.gallery.on = Math.max(world.gallery.on, clamp(1.25 - Math.max(0, shift) * 1.6) * clamp((r.bottom - vh * 0.35) / (vh * 0.5)));
      world.gallery.f = s.f - Math.max(0, shift) * 1.1;
    });
    return () => { off(); tl.scrollTrigger?.kill(); tl.kill(); };
  }, [n]);

  return (
    <section ref={root} id="work" className="dark scene" style={{ "--len": `${n * 130 + 70}svh` } as React.CSSProperties} aria-labelledby="work-h">
      <div className="pin">
        <div className="wrap flex h-full flex-col justify-between pb-[5svh] pt-24">
          <div className="flex items-start justify-between gap-6">
            <h2 id="work-h" className="t3">Real software, live today</h2>
            <div ref={bar} className="dots only-gl !flex pt-3 max-md:hidden" aria-hidden>{PROJECTS.map((p) => <i key={p.id} />)}</div>
          </div>
          <Link href={`/work/${PROJECTS[i].id}`} tabIndex={-1} aria-hidden className="only-gl absolute inset-x-[14%] top-[16%] h-[54%]" />
          <div className="relative [.gl_&]:min-h-[15rem] md:[.gl_&]:min-h-[11rem]">
            {PROJECTS.map((p, k) => (
              <article key={p.id} className="cap grid gap-x-12 gap-y-4 [.gl_&]:inset-x-0 [.gl_&]:bottom-0 mb-16 [.gl_&]:mb-0 md:grid-cols-12 md:items-end" data-on={i === k ? "true" : i > k ? "past" : "false"}>
                <div className="still md:col-span-12"><Screens p={p} wide /></div>
                <div className="md:col-span-5"><h3 className="t2">{p.name}</h3><p className="soft mt-1.5">{credit(p).replace(/\.$/, "")}.</p></div>
                <p className="soft max-w-[32rem] leading-relaxed [.gl_&]:line-clamp-3 md:col-span-4">{p.product}</p>
                <p className="md:col-span-3 md:text-right"><Link href={`/work/${p.id}`} className="btn btn-line">See the case study</Link></p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
