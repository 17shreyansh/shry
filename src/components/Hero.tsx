"use client";

import * as React from "react";
import Link from "next/link";

const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * The headline ends in an oversized full stop. Scrolling opens it until the work inside fills
 * the screen. Layout and motion live in globals.css; this only writes scroll progress to --p.
 */
export function Hero() {
  const root = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = -1;
    const update = () => {
      raf = 0;
      const run = el.offsetHeight - window.innerHeight;
      // the last fifth holds the open scene still before the page moves on
      const p = ease(Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (run * 0.8))));
      if (p !== last) { last = p; el.style.setProperty("--p", p.toFixed(4)); }
    };
    const on = () => { raf ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} className="hero" aria-label="Introduction">
      <div className="hero-stage">
        <h1 className="t1 hero-title">
          <span className="block">We engineer</span>
          <span className="block">the software</span>
          <span className="block">businesses</span>
          <span className="block">run on<span className="sr-only">.</span></span>
        </h1>
        <div className="hero-foot">
          <p className="lead">Websites, apps, SaaS and AI automation. Designed, built and kept running by one senior team.</p>
          <div className="flex shrink-0 items-center gap-6">
            <Link href="/contact" className="btn">Start a project</Link>
            <Link href="#planner" className="link">Plan your idea</Link>
          </div>
        </div>
        <div className="hero-lens" aria-hidden>
          <div className="hero-scene">
            <img className="shot s-left" src="/work/nirmanveda/hero-sm.webp" width={800} height={500} alt="" />
            <img className="shot s-right" src="/work/leadora/hero-sm.webp" width={800} height={500} alt="" />
            <img className="shot s-mid" src="/work/mycloudpg/hero.webp" width={1440} height={900} alt="" fetchPriority="high" />
            <div className="phone s-phone2"><img src="/work/leadora/mobile-sm.webp" width={360} height={779} alt="" /></div>
            <div className="phone s-phone"><img src="/work/nirmanveda/mobile-sm.webp" width={360} height={779} alt="" fetchPriority="high" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
