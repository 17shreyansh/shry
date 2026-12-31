"use client";

import * as React from "react";
import { DOT, LETTERS } from "@/components/Logo";
import { boot, open } from "@/lib/boot";

/** Where the ball rests on S, H, R and Y, then its own place as the logo's dot. In logo units; H and Y cradle it. */
const REST: [number, number][] = [[303, -85], [860, 9], [1347, -71], [1972, -14], DOT];
/** Loading needed before each hop. */
const GATE = [0.2, 0.45, 0.65, 1];
const R = 125, HOP = 400, BEAT = 460, PATIENCE = 8000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const smooth = (t: number) => t * t * (3 - 2 * t);
const at = ([x, y]: [number, number]) => [((x - REST[0][0]) / (R * 2)) * 100, ((y - REST[0][1]) / (R * 2)) * 100];

/**
 * The logo's dot is the loader. It hops across the letters as the 3D stage loads, lights each one, opens the page and
 * flies into the logo in the header. All movement is transform animation, so it stays smooth while the page is busy.
 */
export function Loader() {
  const root = React.useRef<HTMLDivElement>(null);
  const [gone, setGone] = React.useState(false);

  React.useEffect(() => {
    const html = document.documentElement, el = root.current;
    if (!el || !html.classList.contains("boot")) { open(); setGone(true); return; }
    let dead = false;
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const x = $(".boot-x"), y = $(".boot-y"), ball = $(".boot-ball"), fly = $(".boot-fly"), mark = $(".boot-letters"), bg = $(".boot-bg"), pct = $(".boot-pct");
    const letters = Array.from(el.querySelectorAll<HTMLElement>(".boot-letter"));
    const t0 = performance.now();
    let shown = 0, step = 0, prev = t0;
    const count = () => { if (dead || step === 5) return; const now = performance.now(), ease = 1 - Math.exp(-(now - prev) / 90); prev = now; const cap = [22, 46, 68, 90, 100][step]; shown += (Math.min(cap, (performance.now() - t0 > PATIENCE ? 1 : boot.p) * 100) - shown) * ease; pct.textContent = String(Math.round(shown)); requestAnimationFrame(count); };
    count();

    const land = (i: number) => {
      letters[i]?.classList.add("lit");
      letters[i]?.animate([{ transform: "none" }, { transform: "translateY(5%) scaleY(0.95)", offset: 0.28 }, { transform: "translateY(-1.2%) scaleY(1.012)", offset: 0.62 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
    };
    /** Resolves as the ball touches down, so a hop never starts in mid-air. */
    const touchdown = async () => {
      const a = y.getAnimations().find((q) => (q as CSSAnimation).animationName === "boot-bounce");
      if (!a) return;
      const delay = Number(a.effect!.getComputedTiming().delay) || 0, now = Number(a.currentTime) - delay;
      await sleep(now < 0 ? -now : BEAT - (now % BEAT));
    };
    const hop = async (i: number) => {
      const [ax, ay] = at(REST[i]), [bx, by] = at(REST[i + 1]), last = i === 3, ms = last ? 520 : HOP, top = Math.min(ay, by) - (last ? 210 : 150);
      const o = { duration: ms, fill: "forwards" as const };
      y.style.animation = "none"; ball.style.animation = "none";
      x.animate([{ transform: `translateX(${ax}%)` }, { transform: `translateX(${bx}%)` }], o);
      y.animate([{ transform: `translateY(${ay}%)`, easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: `translateY(${top}%)`, offset: last ? 0.4 : 0.48, easing: "cubic-bezier(.6,0,.85,.45)" }, { transform: `translateY(${by}%)` }], o);
      ball.animate([{ transform: "scale(1.16,.82)" }, { transform: "scale(.93,1.08)", offset: 0.2 }, { transform: "scale(1)", offset: 0.5 }, { transform: "scale(.93,1.08)", offset: 0.9 }, { transform: "scale(1.16,.82)" }], o);
      await sleep(ms); if (dead) return;
      step = i + 1; land(i + 1);
      // keep bouncing here until the next part has loaded
      if (!last) { y.getAnimations().forEach((a) => a.cancel()); ball.getAnimations().forEach((a) => a.cancel()); y.style.setProperty("--y", `${by}%`); y.style.animation = `boot-bounce ${BEAT}ms infinite`; ball.style.animation = `boot-squash ${BEAT}ms infinite`; }
    };

    const run = async () => {
      await touchdown(); if (dead) return; land(0);
      for (let i = 0; i < 4; i++) {
        while (!dead && boot.p < GATE[i] && performance.now() - t0 < PATIENCE) await sleep(40);
        // straight on when loading is ahead, otherwise wait for the next touchdown
        if (dead) return;
        const a = y.getAnimations().find((q) => (q as CSSAnimation).animationName === "boot-bounce"), into = a ? Number(a.currentTime) - (Number(a.effect!.getComputedTiming().delay) || 0) : 0;
        if (into > 40) await touchdown();
        if (dead) return;
        await hop(i);
      }
      if (dead) return;
      // the logo is whole: settle, then open the page from the ball outwards
      step = 5; pct.textContent = "100";
      ball.animate([{ transform: "scale(1.16,.82)" }, { transform: "scale(.95,1.06)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 340, fill: "forwards", easing: "ease-out" });
      await sleep(420); if (dead) return;
      const logo = document.querySelector<SVGElement>("header .logo"), from = fly.getBoundingClientRect(), to = logo?.getBoundingClientRect();
      if (!to || !to.width) { finish(); return; }
      const k = to.width / from.width, cx = from.left + (DOT[0] / 2582) * from.width, cy = from.top + (DOT[1] / 768) * from.height, ex = to.left + (DOT[0] / 2582) * to.width, ey = to.top + (DOT[1] / 768) * to.height;
      const reach = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 60;
      pct.classList.add("off"); open();
      el.style.setProperty("--x", `${cx}px`); el.style.setProperty("--y0", `${cy}px`); bg.classList.add("open");
      const start = performance.now(), iris = () => { const u = Math.min(1, (performance.now() - start) / 1050); el.style.setProperty("--r", `${(u * u * (2.4 - 1.4 * u) * reach).toFixed(1)}px`); if (u < 1 && !dead) requestAnimationFrame(iris); };
      iris();
      mark.animate([{ transform: "none" }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${k})` }], { duration: 900, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" });
      // the ball follows on its own arc: down through the middle of the page, then up into the logo
      const px = cx + (ex - cx) * 0.42, py = Math.min(innerHeight * 0.94, cy + innerHeight * 0.42), lx = (DOT[0] / 2582) * from.width, ly = (DOT[1] / 768) * from.height;
      const path = Array.from({ length: 41 }, (_, i) => {
        const u = smooth(i / 40), v = 1 - u, bx = v * v * cx + 2 * v * u * px + u * u * ex, by = v * v * cy + 2 * v * u * py + u * u * ey, s = 1 + (k - 1) * Math.pow(u, 1.25) + Math.sin(u * Math.PI) * 0.3 * (1 - u);
        return { transform: `translate(${(bx - from.left - lx * s).toFixed(2)}px,${(by - from.top - ly * s).toFixed(2)}px) scale(${s.toFixed(4)})` };
      });
      fly.animate(path, { duration: 1250, delay: 90, fill: "forwards" });
      ball.classList.add("flat");
      await sleep(1330); if (dead) return;
      const ring = $(".boot-ring"); ring.style.left = `${ex}px`; ring.style.top = `${ey}px`; ring.classList.add("go");
      finish(650);
    };
    const finish = (after = 0) => { html.classList.remove("boot"); el.classList.add("done"); open(); setTimeout(() => { if (!dead) setGone(true); }, after); };
    run();
    return () => { dead = true; html.classList.remove("boot"); open(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="loader" aria-hidden data-lenis-prevent>
      <div className="boot-bg" />
      <div className="boot-mark boot-letters">
        {LETTERS.map((d) => <svg key={d.slice(0, 12)} viewBox="0 0 2582 768" className="boot-letter"><path transform="translate(17.2 54)" d={d} /></svg>)}
      </div>
      <div className="boot-mark boot-fly"><div className="boot-x"><div className="boot-in"><div className="boot-y"><div className="boot-ball" /></div></div></div></div>
      <span className="boot-pct">0</span>
      <span className="boot-ring" />
    </div>
  );
}
