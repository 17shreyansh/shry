"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, has3D, ScrollTrigger } from "@/lib/gsap";
import { boot } from "@/lib/boot";
import { input } from "@/gl/world";

/** Persistent canvas and smooth scroll. The 3D engine loads after first paint, so text never waits for it. */
export function StageHost() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const lenis = React.useRef<Lenis | null>(null);
  const pathname = usePathname();

  React.useEffect(() => {
    if (!has3D()) return;
    const l = (lenis.current = new Lenis({ lerp: 0.11, anchors: { offset: -72 } }));
    l.on("scroll", (e: Lenis) => { input.scrollV = e.velocity; ScrollTrigger.update(); });
    const raf = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(raf, false, true);
    gsap.ticker.lagSmoothing(0);

    let stage: { dispose(): void } | null = null, gone = false;
    const start = () => import("@/gl/stage").then(({ Stage }) => {
      if (gone || !canvas.current) return;
      boot.p = 0.2;
      stage = new Stage(canvas.current, () => { boot.p = 1; document.documentElement.classList.add("gl-ready"); }, () => { boot.p = 1; document.documentElement.classList.remove("gl"); ScrollTrigger.refresh(); }, (f) => { boot.p = 0.2 + f * 0.5; });
    }).catch(() => { boot.p = 1; document.documentElement.classList.remove("gl"); });
    const id = requestAnimationFrame(() => window.setTimeout(start, 60));
    return () => { gone = true; cancelAnimationFrame(id); gsap.ticker.remove(raf); l.destroy(); stage?.dispose(); };
  }, []);

  React.useEffect(() => {
    lenis.current?.resize();
    if (!window.location.hash) lenis.current?.scrollTo(0, { immediate: true, force: true });
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return <canvas ref={canvas} className="stage" aria-hidden />;
}
