"use client";

import * as React from "react";
import Link from "next/link";
import { has3D } from "@/lib/gsap";
import { clamp, drive, takeScene, world } from "@/gl/world";
import { FOUNDER, TEAM_MEMBERS } from "@/content/team";

const ALL = [{ name: FOUNDER.name, role: "Founder", info: FOUNDER.tagline }, ...TEAM_MEMBERS];

/** The whole team on one screen. The ball hops along the portraits; point at someone and it goes to them. */
export function Crew() {
  const root = React.useRef<HTMLElement>(null);
  const tags = React.useRef<(HTMLButtonElement | null)[]>([]);
  const want = React.useRef(-1);
  const [at, setAt] = React.useState(0);
  const [shown, setShown] = React.useState(false);

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    let on = 0, last = 0, seen = 0, up = false;
    return drive(el, ({ r, vh, wide, narrow, t }) => {
      const dt = Math.min(0.05, t - last); last = t;
      if (r.top > 2 || r.bottom <= 0) { if (r.top > vh * 0.6 || r.bottom <= 0) on = 0; if (up && on === 0) setShown((up = false)); return; }
      takeScene();
      const p = clamp(-r.top / Math.max(1, r.height - vh)), out = clamp((p - 0.74) / 0.24);
      on = Math.min(1, on + dt / 1.5);
      Object.assign(world.bg, { c: "#F5F5F0", k: 1 }); Object.assign(world.veil, { c: out > 0 ? "#08090B" : "#F5F5F0", k: out > 0 ? out : 1 - clamp(on * 3) });
      Object.assign(world.people, { on, narrow, want: want.current, s: narrow ? Math.min(0.53, (wide * 0.96) / 7.8) : Math.min(1.02, (wide * 0.93) / 17.4), y: narrow ? -0.85 : -1.75 });
      Object.assign(world.set, { arena: 1, dust: 0 });
      Object.assign(world.cam, { y: 0.5, ty: 0, calm: 0.5 });
      Object.assign(world.fx, { shadow: 1, haze: 0.8 });
      if (up !== on > 0.8 && out < 0.5) setShown((up = on > 0.8));
      if (world.people.at !== seen) setAt((seen = world.people.at));
      world.people.screen.forEach((q, i) => { const b = tags.current[i]; if (b) { b.style.transform = `translate(${q.x.toFixed(1)}px,${(q.y - q.h).toFixed(1)}px)`; b.style.width = `${q.w.toFixed(1)}px`; b.style.height = `${q.h.toFixed(1)}px`; } });
    });
  }, []);

  return (
    <section ref={root} className="scene text-ink" style={{ "--len": "185svh" } as React.CSSProperties} data-ground="clear" aria-labelledby="crew-h">
      <div className="pin">
        <div className="wrap flex items-start justify-between gap-10 pt-20 md:pt-24">
          <div><h2 id="crew-h" className="t2 max-md:!text-[1.75rem]">You talk to the people who build it</h2><p className="mt-2 text-mute max-md:mt-1 max-md:text-[0.95rem]"><span className="max-md:hidden">Seven people, no account managers. </span><Link className="link relative z-10 text-ink" href="/about">More about us</Link></p></div>
          <p className="min-h-[5rem] w-[21rem] shrink-0 pt-1 leading-relaxed text-mute max-lg:hidden"><strong className="text-ink">{ALL[at].name.split(" ")[0]}. </strong>{ALL[at].info}</p>
        </div>
        {ALL.map((m, i) => (
          <button key={m.name} ref={(e) => { tags.current[i] = e; }} type="button" className="crew-tag" data-on={shown}
            onPointerEnter={() => { want.current = i; }} onPointerLeave={(e) => { if (e.pointerType === "mouse") want.current = -1; }} onFocus={() => { want.current = i; }} onBlur={() => { want.current = -1; }}>
            <span><b>{m.name}</b><i>{m.role}</i></span>
          </button>
        ))}
      </div>
    </section>
  );
}
