"use client";

import * as React from "react";
import Link from "next/link";
import { gsap, has3D } from "@/lib/gsap";
import { clamp, drive, mix, takeScene, world } from "@/gl/world";
import { FOUNDER, TEAM_MEMBERS } from "@/content/team";

const ALL = [{ name: FOUNDER.name, role: "Founder", info: FOUNDER.tagline }, ...TEAM_MEMBERS];
const spot = (i: number) => ({ x: i * 4.7, z: i % 2 ? -2.3 : 0 });

/** Walk along the team: life-size portraits in the white hall, one person in focus at a time. */
export function Crew() {
  const root = React.useRef<HTMLElement>(null);
  const [i, setI] = React.useState(0);
  const n = ALL.length;

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = { f: -0.9, on: 0, veil: 1, out: 0 };
    const tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: () => setI(clamp(Math.round(s.f), 0, n - 1)), scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 } });
    tl.to(s, { on: 1, duration: 1.1 }, 0).to(s, { veil: 0, duration: 0.7 }, 0.05).to(s, { f: 0, duration: 1.2, ease: "power2.out" }, 0);
    for (let k = 1; k < n; k++) tl.to(s, { f: k, duration: 0.8, ease: "power2.inOut" }, ">0.45");
    tl.to(s, { out: 1, duration: 0.7, ease: "power1.in" }, ">0.5").to({}, { duration: 0.1 });
    const off = drive(el, ({ r, narrow }) => {
      if (r.top > 2 || r.bottom <= 0) return;
      takeScene();
      const f = clamp(s.f, -1, n - 1), a = Math.floor(f), k = f - a, p = spot(a), q = spot(a + 1), x = mix(p.x, q.x, k), z = mix(p.z, q.z, k), swing = Math.sin(k * Math.PI);
      Object.assign(world.bg, { c: "#F5F5F0", k: 1 - Math.round(s.out) }); Object.assign(world.veil, { c: s.out > 0 ? "#08090B" : "#F5F5F0", k: s.out > 0 ? Math.min(1, s.out * 1.25) : s.veil });
      if (s.out > 0.9) return;
      Object.assign(world.people, { on: s.on, f, y: -3.37 }); Object.assign(world.set, { arena: 1, ax: x * 0.86, dust: 0 });
      Object.assign(world.cam, { x: x - 2.1 + swing * 0.8, y: -2.1 + swing * 0.5, z: z + 9.4 + swing * 2.4, tx: x, ty: -2.95, tz: z, fov: narrow ? 58 : 34, sx: narrow ? 0 : 0.34, sy: narrow ? 0.2 : 0, roll: swing * 0.02 });
      Object.assign(world.fx, { shadow: 1, haze: 0.85, dof: 0.35 });
    });
    return () => { off(); tl.scrollTrigger?.kill(); tl.kill(); };
  }, [n]);

  const go = (k: number) => { const el = root.current; if (el) window.scrollTo({ top: el.offsetTop + ((1 + k * 1.25) / (n * 1.25 + 1.1)) * (el.offsetHeight - window.innerHeight) }); };

  return (
    <section ref={root} className="scene text-ink" style={{ "--len": `${n * 62 + 130}svh` } as React.CSSProperties} data-ground="clear" aria-labelledby="crew-h">
      <div className="pin">
        <div className="wrap relative h-full">
          <div className="absolute left-[var(--gutter)] top-20 max-w-[24rem] md:top-24"><h2 id="crew-h" className="t4">You talk to the people who build it</h2><p className="mt-1 text-mute">A small team, no account managers. <Link className="link text-ink" href="/about">More about us</Link></p></div>
          <div className="crew">
            {ALL.map((m, k) => (
              <article key={m.name} className="cap fx-rise" data-on={i === k}>
                <h3 className="t0">{m.name}</h3><p className="t4 mt-3">{m.role}</p><p className="mt-3 max-w-[24rem] leading-relaxed text-mute">{m.info}</p>
              </article>
            ))}
          </div>
          <div className="absolute bottom-[4svh] left-[var(--gutter)] flex gap-1.5" role="group" aria-label="Team members">
            {ALL.map((m, k) => <button key={m.name} type="button" onClick={() => go(k)} aria-label={m.name} aria-current={i === k} className="group py-3"><span className={`block h-[3px] rounded-full transition-[width,background-color] duration-300 ${i === k ? "w-10 bg-ink" : "w-5 bg-ink/25 group-hover:bg-ink/60"}`} /></button>)}
          </div>
        </div>
      </div>
    </section>
  );
}
