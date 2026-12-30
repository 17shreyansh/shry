"use client";

import * as React from "react";
import { has3D } from "@/lib/gsap";
import { Logo } from "@/components/Logo";
import { clamp, drive, world } from "@/gl/world";

/** Slot in the footer where the 3D wordmark stands up and its full stop drops in. */
export function Closing() {
  const slot = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const el = slot.current;
    if (!el || !has3D()) return;
    return drive(el.closest("section")!, ({ vh }) => {
      const r = el.getBoundingClientRect(), mid = (r.top + r.height / 2) / vh;
      Object.assign(world.wave, { y: 0.09 - 0.5 * clamp(0.72 - mid, 0, 0.6), a: 0.16, w: 0.42, glow: 1, plan: 0 });
      Object.assign(world.word, { on: clamp((1.12 - mid) / 0.5), y: 5 - mid * 10, s: 1 });
    });
  }, []);
  return <div ref={slot} aria-hidden className="grid h-[44svh] place-items-center md:h-[62svh]"><span className="still"><Logo className="!h-[24vw]" /></span></div>;
}
