"use client";

import * as React from "react";
import { gsap, has3D } from "@/lib/gsap";
import { drive, HOME, mix, takeScene, world } from "@/gl/world";
import { Logo } from "@/components/Logo";

/** Last shot: the lens slides along the letters, close enough to touch, then pulls back to the whole logo as its dot lands. */
export function Closing({ children }: { children: React.ReactNode }) {
  const root = React.useRef<HTMLElement>(null);
  const [on, setOn] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = { word: 0, y: 0, wy: -0.45, rip: 0, rad: 0 }, cam = { ...HOME, x: -4.4, y: 0.5, z: 2.1, tx: -2.9, ty: 0.15, fov: 44, roll: 0.16 };
    const tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: () => setOn(tl.time() > 7.4), scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: window.matchMedia("(pointer: coarse)").matches ? 0.35 : true } });
    tl.to(cam, { x: 2.3, y: -0.35, z: 1.7, tx: 1.7, ty: -0.1, roll: -0.12, duration: 5.6, ease: "sine.inOut" }, 0)
      .to(cam, { x: 0, y: 0, z: HOME.z, tx: 0, ty: 0, fov: 30, roll: 0, duration: 3.4, ease: "power3.inOut" }, 4.8)
      .to(s, { y: -2.75, duration: 3, ease: "power3.inOut" }, 5.2).to(s, { word: 1, duration: 2.6 }, 6.6)
      .set(s, { rip: 1 }, 7.75).to(s, { rad: 30, duration: 2.2, ease: "power1.out" }, 7.75).to(s, { rip: 0, duration: 1.4 }, 8.55).to(s, { wy: 0.02, duration: 3 }, 6).to({}, { duration: 0.6 }, 9.4);
    const off = drive(el, ({ r, vh, wide }) => {
      if (r.top > 2) return;
      takeScene();
      const k = Math.min(1.25, (wide * 0.88) / 7.9) * 0.92, up = Math.max(0, vh - r.bottom) / vh;
      Object.assign(world.wave, { y: s.wy - up * 0.5, a: 0.15, w: 0.42, glow: 1 });
      Object.assign(world.city, { on: up < 0.5 ? 1 : 0, lit: 1 - up * 1.6, rise: 1.15 * (1 - up), base: -6.3 + up * 10, lane: 3.2, z: 3, rip: s.rip, rad: s.rad, cx: 3 * k, cz: 0, fog: 0.024 });
      Object.assign(world.fx, { shadow: 1, dof: cam.z < 6 ? 0.5 : 0 }); world.set.dust = 1;
      Object.assign(world.word, { on: 0.36 + 0.64 * s.word, y: s.y * mix(1, 0.9, Math.min(1, 10 / wide)) + up * 10, s: k });
      const near = 1 - Math.min(1, (cam.z - 1.7) / 14);
      Object.assign(world.cam, cam, { x: cam.x * mix(1, k, near), tx: cam.tx * mix(1, k, near), z: cam.z * mix(1, Math.max(0.55, k), near) });
    });
    return () => { off(); tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);
  return (
    <section ref={root} aria-labelledby="cta-h" className="dark scene" style={{ "--len": "300svh" } as React.CSSProperties}>
      <div className="pin">
        <div className="cap fx-rise [.gl_&]:inset-x-0 [.gl_&]:top-[max(10svh,5rem)]" data-on={on}>{children}</div>
        <div aria-hidden className="still grid place-items-center pt-20"><Logo className="!h-[24vw]" /></div>
      </div>
    </section>
  );
}
