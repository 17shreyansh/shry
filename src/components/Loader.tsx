"use client";

import * as React from "react";
import { DOT, LETTERS } from "@/components/Logo";
import { boot, clear, finishBoot, lift } from "@/lib/boot";

/** Shortest and longest time on screen before the page opens. */
const LEAST = 900, MOST = 8000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const smooth = (t: number) => t * t * (3 - 2 * t);
const Word = () => <svg viewBox="0 0 2582 768"><path transform="translate(17.2 54)" d={LETTERS.join(" ")} /></svg>;

/**
 * A lime page while the 3D stage loads. When everything is ready the lime shrinks into a ball, which is the logo's dot,
 * and the logo flies to its place in the header.
 */
export function Loader() {
  const root = React.useRef<HTMLDivElement>(null);
  const [gone, setGone] = React.useState(false);

  React.useEffect(() => {
    const html = document.documentElement, el = root.current;
    if (!el || !html.classList.contains("boot")) { finishBoot(); setGone(true); return; }
    let dead = false, frame = 0;
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const bg = $(".boot-bg"), white = $(".boot-white"), fly = $(".boot-fly"), ball = $(".boot-ball"), fill = $(".boot-fill"), pct = $(".boot-pct");
    const t0 = performance.now(); let shown = 0, prev = t0, full = false, creep = 0;
    const count = () => {
      const now = performance.now(); creep = Math.max(creep, shown) + ((97 - Math.max(creep, shown)) * (now - prev)) / 6000;
      const target = full ? 100 : Math.min(99, Math.max(boot.p * 100, creep));
      shown += (target - shown) * (1 - Math.exp(-(now - prev) / 110)); prev = now;
      const n = full && shown > 99 ? 100 : Math.floor(shown); pct.textContent = String(n); fill.style.clipPath = `inset(-5% ${100 - n * 0.9}% -5% -5%)`;
      if (n < 100 && !dead) frame = requestAnimationFrame(count);
    };
    count();

    const finish = (after = 0) => { html.classList.remove("boot"); el.classList.add("done"); finishBoot(); setTimeout(() => { if (!dead) setGone(true); }, after); };
    const run = async () => {
      while (!dead && (boot.p < 1 || performance.now() - t0 < LEAST) && performance.now() - t0 < MOST) await sleep(40);
      full = true; await sleep(480); if (dead) return;
      const logo = document.querySelector<SVGElement>("header .logo"), from = fly.getBoundingClientRect(), to = logo?.getBoundingClientRect();
      if (!to || !to.width) { finish(); return; }
      const lx = (DOT[0] / 2582) * from.width, ly = (DOT[1] / 768) * from.height, cx = from.left + lx, cy = from.top + ly, k = to.width / from.width, r = (125 / 2582) * from.width;
      const ex = to.left + (DOT[0] / 2582) * to.width, ey = to.top + (DOT[1] / 768) * to.height, reach = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 20;

      // 1. the page becomes the ball
      pct.classList.add("off"); $(".boot-pulse").classList.add("off"); lift.now();
      const c = `at ${cx}px ${cy}px`;
      const shrink = bg.animate([{ clipPath: `circle(${reach}px ${c})` }, { clipPath: `circle(${r}px ${c})` }], { duration: 950, easing: "cubic-bezier(.62,0,.16,1)", fill: "forwards" });
      await shrink.finished.catch(() => {}); if (dead) return;
      bg.style.visibility = "hidden";
      ball.animate([{ transform: "scale(1)" }, { transform: "scale(.82)", offset: 0.3 }, { transform: "scale(1.08)", offset: 0.65 }, { transform: "scale(1)" }], { duration: 300, easing: "ease-out" });
      await sleep(140); if (dead) return;

      // 2. the letters go to the header, the ball follows on its own arc and lands last
      white.animate([{ transform: "none" }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${k})` }], { duration: 800, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" });
      setTimeout(() => clear.now(), 430);
      const px = cx + (ex - cx) * 0.45, py = Math.min(innerHeight * 0.92, cy + innerHeight * 0.34);
      const path = Array.from({ length: 41 }, (_, i) => {
        const u = smooth(i / 40), v = 1 - u, bx = v * v * cx + 2 * v * u * px + u * u * ex, by = v * v * cy + 2 * v * u * py + u * u * ey, s = 1 + (k - 1) * Math.pow(u, 1.2);
        return { transform: `translate(${(bx - from.left - lx * s).toFixed(2)}px,${(by - from.top - ly * s).toFixed(2)}px) scale(${s.toFixed(4)})` };
      });
      const land = fly.animate(path, { duration: 1050, delay: 60, fill: "forwards" });
      await land.finished.catch(() => {}); if (dead) return;
      const ring = $(".boot-ring"); ring.style.left = `${ex}px`; ring.style.top = `${ey}px`; ring.classList.add("go");
      finish(650);
    };
    run();
    return () => { dead = true; cancelAnimationFrame(frame); html.classList.remove("boot"); finishBoot(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="loader" aria-hidden data-lenis-prevent>
      <div className="boot-mark boot-white"><Word /></div>
      <div className="boot-mark boot-fly"><div className="boot-ball" /></div>
      <div className="boot-bg">
        <div className="boot-mark"><div className="boot-dim"><Word /></div><div className="boot-fill"><Word /></div><span className="boot-pulse" /></div>
        <span className="boot-pct">0</span>
      </div>
      <span className="boot-ring" />
    </div>
  );
}
