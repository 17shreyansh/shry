"use client";

import * as React from "react";
import Link from "next/link";
import { gsap, has3D } from "@/lib/gsap";
import { clamp, curve, drive, HOME, input, mix, world } from "@/gl/world";
import { PROJECTS } from "@/content/site";
import { PROCESS_PAGE } from "@/content/services";
import { SERVICE_ROWS } from "@/components/Services";
import { credit, Screens } from "@/components/Work";

const LAYERS = [
  { name: "Interface", text: "The screens your customers and staff touch. Designed first, because that's what people judge." },
  { name: "Logic", text: "The rules of your business, written down once and followed every time." },
  { name: "Data", text: "Every order, payment and customer in one place, backed up and yours." },
  { name: "Foundation", text: "Hosting, security and updates, looked after long after launch day." },
];

/** Total length in timeline units, and how much scroll one unit takes. */
const END = 306, UNIT = 5.6;
/** When each caption is on screen. The key is also its position in the document. */
const CUES: Record<string, [number, number]> = {
  open: [-1, 20], plan: [21, 41], real: [41, 58], layers: [59, 93],
  w0: [113, 124], w1: [129, 139], w2: [144.5, 152],
  s0: [163, 174], s1: [184, 195], s2: [204, 214], s3: [229, 236.5],
  p0: [244, 251.5], p1: [257, 265.5], p2: [271, 279.5], p3: [285, 294],
};
/** Stretches where the picture behind the page is light. */
const isLight = (t: number) => (t > 174.5 && t < 213.5) || t > 303;
const SCENES = [{ name: "Start", at: 0, until: 60 }, { name: "Layers", at: 72, until: 103 }, { name: "Work", at: 118, until: 156 }, { name: "Services", at: 168, until: 237 }, { name: "Process", at: 248, until: 999 }];

/** One continuous shot from the headline to the end of the process. GSAP ScrollTrigger scrubs it; src/gl renders it. */
export function Film() {
  const root = React.useRef<HTMLElement>(null);
  const copy = React.useRef<HTMLDivElement>(null);
  const rail = React.useRef<HTMLElement>(null);
  const [cue, setCue] = React.useState("open");
  const [layer, setLayer] = React.useState(0);
  const hover = React.useRef(-1);
  const active = React.useRef(-1);

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = {
      hold: 0.5, glow: 0, wy: 0.06, wa: 0.125, ww: 0.36, plan: 0, gone: 0,
      ph: 0, scan: -0.05, draw: 0, rx: -1.05, ry: 0, s: 2.9, y: -9, x: 0, open: 0,
      hall: 0, f: 0,
      win: 0, winP: 0, winR: -0.95, chain: 0, chainR: -1.35, gyro: 0, pins: 0, pinP: 0.3, pinRx: -1.45, pinY: -1.7,
      cityOn: 1, rise: 0.05, cz: 0, cbase: -5.4, clane: 1.6, clit: 0, cfog: 0.026, dof: 0, turn: 0, arms: 0,
      run: 0, p: -0.95, launch: 0, bg: 0, veil: 0, nk: 1.45,
    };
    const cam = { ...HOME, y: 9, ty: 1.2 }, chase = { lag: 0.1, dr: 2.6, dy: 3.4 };
    let bg = "#BFEA5A", veil = "#BFEA5A";
    const intro = gsap.fromTo(s, { glow: 0 }, { glow: 1, duration: 2.2, ease: "power2.out", delay: 0.2 });
    // opening crane: the camera sinks to street level while the city grows and switches its lights on
    const crane = gsap.timeline().to(cam, { y: 0.2, ty: 3.5, duration: 3.4, ease: "power3.out" }, 0.1).to(s, { rise: 1, clit: 1, duration: 3.2, ease: "power3.out" }, 0.25);
    const rise = gsap.from(copy.current!.querySelectorAll("[data-in]"), { y: 34, opacity: 0, filter: "blur(10px)", duration: 1.3, ease: "power3.out", stagger: 0.09, clearProps: "all" });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 },
      onUpdate: () => {
        const T = tl.time();
        setCue(Object.keys(CUES).find((k) => T >= CUES[k][0] && T < CUES[k][1]) ?? "");
        const i = clamp(Math.floor((T - 66) / 7), 0, 3);
        if (hover.current < 0) setLayer(i);
        active.current = T > 62 && T < 93 ? i : -1;
        // ground colours are picked by time, so scrubbing backwards is always right
        bg = T < 195.5 ? "#BFEA5A" : T < 230 ? "#F5F5F0" : "#BFEA5A";
        veil = T < 130 || T > 270 ? "#BFEA5A" : "#08090B";
        document.documentElement.dataset.film = isLight(T) ? "light" : "dark";
        const n = rail.current, k = SCENES.findIndex((c) => T < c.until);
        if (n) { n.style.setProperty("--at", String(clamp(T / (END - 6)))); n.querySelectorAll("button").forEach((b, j) => b.toggleAttribute("data-on", j === k)); n.style.opacity = T > 14 && T < 298 ? "1" : "0"; }
      },
    });

    /* 1. light, blueprint, product */
    tl.fromTo(s, { cz: 0 }, { cz: 26, duration: 34, ease: "power1.in" }, 0)
      .fromTo(s, { hold: 0.5 }, { hold: 0, duration: 9, ease: "power1.inOut" }, 0)
      .fromTo(cam, { y: 0.2, ty: 3.5 }, { y: 0, ty: 0, duration: 20, ease: "sine.inOut", immediateRender: false }, 1)
      .fromTo(s, { cbase: -5.4 }, { cbase: -13, duration: 18, ease: "power2.in", immediateRender: false }, 13)
      .set(s, { cityOn: 0 }, 33)
      /* the skyline returns behind the finished phone */
      .set(s, { cityOn: 1, cz: 8, clane: 7, cbase: -14, cfog: 0.024 }, 46).to(s, { cbase: -5.6, duration: 16, ease: "power2.out" }, 47).to(s, { cz: 16, duration: 60 }, 47)
      .to(s, { dof: 0.75, duration: 8 }, 60).to(s, { dof: 0, duration: 4 }, 94)
      .to(s, { wy: 1.3, duration: 30, ease: "power2.in" }, 2)
      .to(s, { wa: 0.46, ww: 0.42, duration: 14, ease: "sine.out" }, 3)
      .to(s, { plan: 1, duration: 10 }, 5).set(s, { ph: 1 }, 4)
      .to(s, { s: 1.66, y: -0.15, rx: 0, duration: 27, ease: "power2.out" }, 7)
      .to(s, { draw: 1, duration: 20 }, 12).set(s, { gone: 1 }, 33)
      .to(s, { scan: 1.1, duration: 16, ease: "sine.inOut" }, 39)
      .to(s, { plan: 0, duration: 11 }, 43)
      .set(s, { wy: -0.42, wa: 0.1, ww: 0.36 }, 57)
      .to(s, { wy: -0.07, duration: 9, ease: "power2.out" }, 58)
      .to(s, { ry: -0.72, rx: 0.2, s: 1.24, x: 1, y: 0, duration: 11, ease: "power2.inOut" }, 57)
      .to(s, { open: 1, duration: 13, ease: "power3.inOut" }, 60)
      .to(s, { ry: -0.98, rx: 0.12, duration: 20 }, 73)
      /* the layers close, the phone turns to face us, and the camera dives into its lime card */
      .to(s, { open: 0, ry: 0, rx: 0, x: 0, duration: 7, ease: "power3.inOut" }, 93)
      .to(cam, { calm: 0, duration: 4 }, 93)
      .to(s, { wy: -0.5, duration: 7 }, 94)
      .to(cam, { x: 0.99, y: -0.55, tx: 0.99, ty: -0.55, z: 0.46, duration: 10, ease: "power3.in" }, 97)
      .to(cam, { roll: 0.5, duration: 10, ease: "power2.in" }, 97)
      .to(s, { veil: 1, duration: 1.6 }, 105.4)

    /* 2. the hall */
      .set(s, { ph: 0, hall: 1, glow: 0, cityOn: 0 }, 107.2)
      .to(s, { dof: 0.7, duration: 5 }, 113).to(s, { dof: 0, duration: 3 }, 150)
      .set(cam, { x: 0, y: 2.2, z: 30, tx: 0, ty: 0.4, tz: 0, fov: 58, roll: 0 }, 107.2)
      .to(s, { veil: 0, duration: 3 }, 107.6)
      .to(cam, { x: 1.7, y: 0.5, z: 5.2, tx: -1.1, ty: 0.1, tz: -4, fov: 46, sx: -0.3, duration: 9, ease: "power3.out" }, 107.4)
      .to(cam, { x: 1.1, z: 4.2, duration: 7 }, 116.4)
      .to(cam, { x: -2.1, y: -1.5, z: -13.6, tx: 1.2, ty: 0.7, tz: -23, roll: -0.09, sx: 0.34, duration: 8.6, ease: "power2.inOut" }, 123.4)
      .to(s, { f: 1, duration: 7 }, 124)
      .to(cam, { x: -1.4, z: -14.4, roll: -0.05, duration: 6 }, 132)
      .to(cam, { x: 0, y: 5.2, z: -27, tx: 0, ty: -0.5, tz: -43, roll: 0, sx: 0, duration: 5.4, ease: "power2.in" }, 138)
      .to(cam, { y: 0.5, z: -27.6, ty: 0.05, sy: 0.42, duration: 5, ease: "power3.out" }, 143.4)
      .to(s, { f: 2, duration: 6 }, 138.5)
      .to(cam, { z: -27.1, duration: 4 }, 148.4)
      /* straight through the last screen */
      .to(cam, { z: -42.4, ty: 0.5, y: 0.5, sy: 0, duration: 4.4, ease: "power3.in" }, 152)
      .to(s, { veil: 1, duration: 1.2 }, 155.2)

    /* 3. a product flies together: dolly zoom, parts arriving from behind the lens */
      .set(s, { hall: 0, win: 1, arms: 0, cityOn: 1, cbase: -5.6, clane: 8.5, cz: 0, cfog: 0.022 }, 156.6)
      .to(s, { arms: 1, duration: 5, ease: "power3.out" }, 157.4).to(s, { arms: 0, duration: 4, ease: "power2.in" }, 171).to(s, { cz: 6, duration: 18 }, 156.6)
      .set(cam, { x: 0, y: 0, z: 5.6, tx: 0, ty: 0, tz: 0, fov: 78, sy: -0.02, calm: 1 }, 156.6)
      .to(s, { veil: 0, duration: 1.2 }, 156.6)
      .to(s, { winP: 1, duration: 11 }, 156.6)
      .to(cam, { z: 19, fov: 27, duration: 11.5, ease: "power2.inOut" }, 156.8)
      .to(s, { winR: -0.28, duration: 15, ease: "power2.out" }, 156.6)
      .to(s, { winP: 0.12, duration: 4, ease: "power2.in" }, 173)

    /* 4. lime: a macro run along the chain, then back to see all of it */
      .to(s, { bg: 1, duration: 1.8, ease: "power2.in" }, 173.6)
      .set(s, { win: 0, chain: 1, cityOn: 0, dof: 1, turn: 0 }, 176).to(s, { turn: 5, duration: 20 }, 176).to(s, { dof: 0.35, duration: 6 }, 184)
      .set(cam, { x: -9.5, y: -2.13, z: 4.3, tx: -8.2, ty: -1.84, tz: 0, fov: 40, roll: 0.22, sy: 0 }, 176)
      .to(cam, { x: 4.6, y: 1.03, tx: 5.8, ty: 1.3, duration: 9.4, ease: "sine.inOut" }, 176)
      .to(cam, { roll: -0.1, duration: 9.4 }, 176)
      .to(cam, { x: 0, y: 0, z: 17, tx: 0, ty: 0, fov: 34, roll: 0, duration: 6.6, ease: "power3.inOut" }, 183.4)
      .to(s, { chainR: -1.02, duration: 12, ease: "power1.out" }, 184)

    /* 5. white room: start inside the rings and pull out */
      .to(cam, { z: 1.4, duration: 2.4, ease: "power3.in" }, 194)
      .set(s, { chain: 0, gyro: 1, dof: 0, turn: 0 }, 196).to(s, { turn: 6, duration: 18 }, 196)
      .set(cam, { x: 0.2, y: 0.5, z: 1.75, tx: 5, ty: 0.4, tz: 1, fov: 96, roll: 0.35 }, 196.4)
      .to(cam, { x: 3.2, y: 1.2, z: 5, tx: 0, ty: 0, tz: 0, fov: 60, roll: 0.1, duration: 4.4, ease: "power1.in" }, 196.6)
      .to(cam, { x: 0, y: 0, z: 18.6, fov: 30, roll: 0, sx: -0.5, duration: 6, ease: "power3.out" }, 201)

    /* 6. low over a field of pins, which tilts up and turns out to be a tick */
      .to(s, { bg: 0, duration: 1.6 }, 213.4)
      .set(s, { gyro: 0, pins: 1, dof: 1 }, 214.6).to(s, { dof: 0, duration: 6 }, 223)
      .set(cam, { x: 1.6, y: -0.35, z: 7, tx: 0, ty: -1.1, tz: -4, fov: 58, sx: 0, roll: -0.12 }, 214.6)
      .to(cam, { x: -0.8, y: 0.1, z: 1.9, ty: -1.4, roll: 0.05, duration: 8.6, ease: "sine.inOut" }, 214.6)
      .to(cam, { x: 0, y: 0, z: 19, tx: 0, ty: 0, tz: 0, fov: 31, roll: 0, sx: 0.44, duration: 8, ease: "power3.inOut" }, 222.6)
      .to(s, { pinRx: -0.1, pinY: 0, duration: 8, ease: "power3.inOut" }, 222.4)
      .to(s, { pinP: 1, duration: 6 }, 225.5)

    /* 7. the marble run: a different camera at every stop */
      .to(s, { veil: 1, duration: 1.4 }, 236)
      .to(cam, { ty: 9, duration: 2, ease: "power2.in" }, 235.6)
      .set(s, { pins: 0, run: 1, cityOn: 1, cbase: -23, clane: 7.5, clit: 2.4, cz: 0, cfog: 0.0125, dof: 0.55 }, 237.6).to(s, { cz: 26, duration: 64 }, 238).set(cam, { fov: 58, sx: 0 }, 237.6)
      .to(s, { veil: 0, duration: 1.8 }, 238)
      .to(s, { p: 0.05, duration: 9, ease: "sine.out" }, 237.8)
      .to(chase, { lag: 0.13, dr: 0.5, dy: 1.7, duration: 8, ease: "power2.inOut" }, 237.8)
      .to(cam, { sx: 0.4, duration: 6, ease: "power1.inOut" }, 240)
      .to(s, { p: 1.05, duration: 9.5, ease: "power1.inOut" }, 251)
      .to(chase, { lag: 0.17, dr: -3.1, dy: 0.5, duration: 8, ease: "power1.inOut" }, 251.5)
      .to(cam, { sx: -0.42, fov: 66, duration: 7, ease: "power1.inOut" }, 251.5)
      .to(s, { p: 2.05, duration: 9.5, ease: "power1.inOut" }, 265)
      .to(chase, { lag: -0.12, dr: 1.4, dy: 0.7, duration: 8, ease: "power1.inOut" }, 265.5)
      .to(cam, { sx: 0.32, fov: 54, duration: 7, ease: "power1.inOut" }, 265.5)
      .to(s, { p: 3.05, duration: 9.5, ease: "power1.inOut" }, 279)
      .to(chase, { lag: 0.03, dr: 7.5, dy: 6, duration: 8.5, ease: "power1.inOut" }, 279.5)
      .to(cam, { sx: 0, sy: 0.36, fov: 50, duration: 7, ease: "power1.inOut" }, 279.5)
      .to(cam, { sy: 0, duration: 5, ease: "power1.inOut" }, 294.5)
      /* the ball leaves the rails and becomes the next section */
      .to(s, { p: 3.72, duration: 6, ease: "power1.in" }, 294)
      .to(chase, { lag: -0.1, dr: 3, dy: 1.2, duration: 6, ease: "power2.inOut" }, 294)
      .to(s, { launch: 1, duration: 4.6, ease: "power2.in" }, 299)
      .to(s, { veil: 1, duration: 0.9 }, 303)
      .set(s, { bg: 1 }, 304).set({}, {}, END);

    const off = drive(el, ({ vh, wide, narrow, t }) => {
      const T = tl.time(), scene = T > 107.2;
      Object.assign(world.wave, { y: s.wy, a: s.wa, w: s.ww, glow: s.glow, plan: s.plan });
      Object.assign(world.cam, cam);
      Object.assign(world.chase, chase);
      Object.assign(world.bg, { c: bg, k: s.bg }); Object.assign(world.veil, { c: veil, k: s.veil });
      if (narrow && scene) {
        // portrait: a wider lens, the picture in the upper part, captions below
        const c = world.cam, riding = s.run > 0;
        c.fov = (2 * Math.atan(Math.tan((c.fov * Math.PI) / 360) * mix(1, riding ? 1.35 : 1.75, clamp((c.z - 2) / 9) || (riding ? 1 : 0))) * 180) / Math.PI;
        c.sx = 0; c.sy = riding || T > 160 ? 0.26 : 0.2;
      }
      if (s.ph) {
        const fit = Math.min(1, wide / 3.6), dive = clamp((T - 93) / 6);
        Object.assign(world.phone, {
          on: 1, scan: s.scan, draw: s.draw, rx: s.rx, ry: s.ry, open: s.open,
          s: s.s * mix(fit * (narrow ? 0.84 - s.x * 0.14 : 1), 1, dive), x: narrow ? 0 : s.x * Math.min(wide * 0.2, 3.6), y: s.y + (narrow ? 1.05 + s.x : 0) * (1 - dive),
          focus: hover.current >= 0 ? hover.current : active.current,
        });
      }
      Object.assign(world.gallery, { on: s.hall, f: s.f, hall: s.hall > 0 });
      const o = world.obj;
      const base = world.city;
      Object.assign(base, { on: s.cityOn, rise: s.rise * (s.run ? 4.4 : s.win ? 1.25 : 1), z: s.cz, base: s.cbase, lane: s.clane, lit: s.clit, fog: s.cfog, scale: s.run ? 1.7 : 1 });
      Object.assign(world.set, { arch: s.hall, arms: s.win * s.arms, gears: s.chain, arena: s.gyro, turn: s.turn, dust: (s.run ? 1.3 : s.hall ? 1.1 : 0.7) * (1 - s.bg) });
      Object.assign(world.fx, { bloom: s.ph && s.plan < 0.05 ? 0.6 : s.pins ? 0.7 : 1, dof: s.dof, haze: s.gyro ? 0.75 : s.chain ? 0.8 : s.hall || s.run ? 0.55 : 0, shadow: s.win || s.chain || s.gyro || s.pins || s.run || s.ph ? 1 : 0 });
      if (s.win) Object.assign(o.window, { on: 1, s: 1.36, p: s.winP, pose: [0.1, s.winR, 0] });
      if (s.chain) Object.assign(o.links, { on: 1, s: 1.45, p: 1, pose: [0, 0.5 + t * 0.12, s.chainR] });
      if (s.gyro) Object.assign(o.gyro, { on: 1, s: 2.15, p: 1, pose: [0.3, t * 0.12, 0] });
      if (s.pins) Object.assign(o.pins, { on: 1, s: 2.1, p: s.pinP, y: s.pinY, pose: [s.pinRx, 0, 0] });
      if (s.run) Object.assign(world.track, { on: 1, ride: true, p: s.p, launch: s.launch });
      // the rising light wipes the headline away
      const c = copy.current;
      if (c && !s.gone) {
        const pts = ["0% 0%", "100% 0%"];
        for (let i = 20; i >= 0; i--) pts.push(`${i * 5}% ${((1 - curve(i / 20, t) + s.hold) * 100).toFixed(2)}%`);
        c.style.clipPath = `polygon(${pts.join(",")})`; c.style.visibility = "visible";
      } else if (c) c.style.visibility = "hidden";
      void vh;
    });

    // drag to turn whatever is on stage
    let px = 0, py = 0, down = false;
    const dn = (e: PointerEvent) => { if ((e.target as Element).closest("a,button")) return; down = true; px = e.clientX; py = e.clientY; };
    const mv = (e: PointerEvent) => { if (!down) return; input.spinY += (e.clientX - px) * 0.004; input.spinX += e.pointerType === "touch" ? 0 : (e.clientY - py) * 0.003; px = e.clientX; py = e.clientY; };
    const up = () => { down = false; };
    el.addEventListener("pointerdown", dn); window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    return () => {
      off(); crane.kill(); intro.kill(); rise.revert(); tl.scrollTrigger?.kill(); tl.kill(); delete document.documentElement.dataset.film;
      el.removeEventListener("pointerdown", dn); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
    };
  }, []);

  const jump = (at: number) => { const el = root.current; if (el) window.scrollTo({ top: el.offsetTop + (at / END) * (el.offsetHeight - window.innerHeight), behavior: "auto" }); };
  const cap = (k: string) => ({ "data-on": cue === k });
  const [web, connect, support, ai] = SERVICE_ROWS;

  return (
    <section ref={root} className="dark scene film" style={{ "--len": `${END * UNIT + 100}svh` } as React.CSSProperties} aria-label="What we do and how we work">
      <div className="pin">
        <div ref={copy} className="flex min-h-[70svh] flex-col items-center justify-center px-[var(--gutter)] pb-[9svh] text-center [.gl_&]:absolute [.gl_&]:inset-0">
          <h1 data-in className="t0 max-w-[17ch]">We engineer the software businesses run on</h1>
          <p data-in className="lead mt-7 !max-w-[31rem]">Websites, apps, SaaS and AI automation. Designed, built and kept running by one senior team.</p>
          <div data-in className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn">Start a project</Link>
            <Link href="#planner" className="btn btn-line">Plan your idea</Link>
          </div>
        </div>
        <div aria-hidden className="shade only-gl" data-on={cue !== "" && cue !== "open"} data-light={["s1", "s2"].includes(cue) ? cue : undefined} data-side={({ w0: "r", p0: "l", p1: "r", p2: "l", p3: "b", w1: "l", w2: "b", s3: "l" } as Record<string, string>)[cue]} />

        <div className="caps">
          <div className="cap at-bl fx-rise" {...cap("plan")}><h2 className="t2">First, a drawing</h2><p className="lead mt-3">Every screen and every step is planned with you before a line of code exists.</p></div>
          <div className="cap at-br fx-rise" {...cap("real")}><h2 className="t2">Then, the real thing</h2><p className="lead mt-3">Working software you can hold and use at each stage, not a reveal at the end.</p></div>
          <div className="cap at-l fx-rise" {...cap("layers")}>
            <h2 className="t2 mb-6 max-md:!text-[1.9rem]">We build every layer</h2>
            <div className="border-b border-white/15">
              {LAYERS.map((l, i) => (
                <div key={l.name} className="layer-row max-md:!py-2.5" data-on={layer === i} onPointerEnter={() => { hover.current = i; setLayer(i); }} onPointerLeave={() => { hover.current = -1; }}>
                  <h3 className="t4">{l.name}</h3><p><span>{l.text}</span></p>
                </div>
              ))}
            </div>
          </div>

          {PROJECTS.map((p, k) => (
            <article key={p.id} className={`cap ${["at-r fx-left", "at-l fx-right", "at-b fx-zoom"][k % 3]}`} {...cap(`w${k}`)}>
              <div className="still mb-6"><Screens p={p} wide /></div>
              <h2 className={k === 2 ? "t0" : "t1"}>{p.name}</h2>
              <p className="soft mt-2">{credit(p).replace(/\.$/, "")}</p>
              <p className="mt-4 max-w-[30rem] leading-relaxed [.gl_.at-b_&]:mx-auto [.gl_&]:line-clamp-3">{p.product}</p>
              <Link href={`/work/${p.id}`} className="btn mt-6">See the case study</Link>
            </article>
          ))}

          <article className="cap at-frame fx-zoom" {...cap("s0")}>
            <h2 className="t0">{web.name}</h2>
            <div className="foot"><p className="lead">{web.line}</p><Link href={web.href} className="btn btn-line">{web.cta}</Link></div>
          </article>
          <article className="cap at-split on-light fx-wipe" {...cap("s1")}>
            <h2 className="t0 max-w-[12ch]">{connect.name}</h2>
            <div className="foot"><p className="lead">{connect.line}</p><p className="mt-3 leading-relaxed">{connect.items.join(", ")}</p><Link href={connect.href} className="btn mt-6">{connect.cta}</Link></div>
          </article>
          <article className="cap at-r on-light fx-left" {...cap("s2")}>
            <h2 className="t1">{support.name}</h2><p className="lead mt-5">{support.line}</p>
            <ul className="mt-6">{support.items.map((x) => <li key={x} className="border-t border-ink/15 py-2.5 max-md:hidden">{x}</li>)}</ul>
            <Link href={support.href} className="btn mt-5">{support.cta}</Link>
          </article>
          <article className="cap at-bl fx-right" {...cap("s3")}><h2 className="t1">{ai.name}</h2><p className="lead mt-5">{ai.line}</p><Link href={ai.href} className="btn btn-line mt-7">{ai.cta}</Link></article>

          {PROCESS_PAGE.map((p, k) => (
            <article key={p.title} className={`cap ${["at-bl fx-right", "at-tr fx-left", "at-tl fx-right", "at-b fx-zoom"][k]}`} {...cap(`p${k}`)}>
              <h2 className={k === 3 ? "t0" : "t1"}>{p.title}</h2>
              <p className="lead mt-4 [.gl_.at-b_&]:mx-auto">{p.lead}</p>
              <p className="mt-4 max-w-[28rem] leading-relaxed [.gl_.at-b_&]:mx-auto"><span className="soft">You get </span>{p.get.charAt(0).toLowerCase() + p.get.slice(1)}</p>
              {k === 3 && <Link href="/process" className="btn btn-line mt-6">See every step in detail</Link>}
            </article>
          ))}
        </div>

        <nav ref={rail} aria-label="Scenes" className="rail only-gl">
          {SCENES.map((c) => <button key={c.name} type="button" onClick={() => jump(c.at)} style={{ top: `${(c.at / (END - 6)) * 100}%` }}><span>{c.name}</span></button>)}
          <i aria-hidden />
        </nav>
      </div>
    </section>
  );
}
