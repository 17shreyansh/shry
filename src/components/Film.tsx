"use client";

import * as React from "react";
import Link from "next/link";
import { clear, lift } from "@/lib/boot";
import { gsap, has3D } from "@/lib/gsap";
import { clamp, curve, drive, HOME, input, mix, world } from "@/gl/world";
import { PROJECTS } from "@/content/site";
import { SERVICE_ROWS } from "@/components/Services";
import { credit, Screens } from "@/components/Work";

const LAYERS = [
  { name: "Interface", text: "The screens your customers and staff touch. Designed first, because that's what people judge." },
  { name: "Logic", text: "The rules of your business, written down once and followed every time." },
  { name: "Data", text: "Every order, payment and customer in one place, backed up and yours." },
  { name: "Foundation", text: "Hosting, security and updates, looked after long after launch day." },
];

/** Total length in timeline units, and how much scroll one unit takes. */
const END = 358, UNIT = 5.2;
/** When each caption is on screen. The key is also its position in the document. */
const CUES: Record<string, [number, number]> = {
  open: [-1, 20], plan: [21, 41], real: [41, 58], layers: [59, 93],
  w0: [116, 132], w1: [145, 161], w2: [173, 185],
  s0: [196, 207], s1: [217, 228], s2: [237, 247], s3: [262, 269.5],
  p0: [273.5, 284.5], p1: [294.5, 305], p2: [316, 328], p3: [337, 346.5],
};
/** Stretches where the picture behind the page is light. */
const isLight = (t: number) => (t > 207.5 && t < 246.5) || t > 355;
const SCENES = [{ name: "Start", at: 0, until: 60 }, { name: "Layers", at: 72, until: 103 }, { name: "Work", at: 120, until: 189 }, { name: "Services", at: 201, until: 270 }, { name: "Process", at: 278, until: 999 }];
/** What the scenery on each stage stands for. */
const SETS = ["Every lit room is a bed that's taken", "The crane is an order on its way to site", "One script tag, four tools switched on"];
/** The process, told through what happens on screen. */
const STORY = [
  { title: "Bring us the mess", step: "Understand", text: "Chats, notebooks, spreadsheets, missed calls. We sit with the people who do the work and find out what really happens." },
  { title: "We sort it into a plan", step: "Plan", text: "Everything gets a place and a path. You see what the first version includes, what waits and what it costs, in writing." },
  { title: "It becomes one system", step: "Build and connect", text: "Floor by floor, the pieces lock together. You use working software at every stage, not at the end." },
  { title: "Then we keep it running", step: "Support and improve", text: "The lights stay on. We watch it, fix it and add to it as your business grows." },
];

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
      hall: 0, f: 0, o0: 0, o1: 0, o2: 0,
      win: 0, winP: 0, winR: -0.95, chain: 0, chainR: -1.35, gyro: 0, pins: 0, pinP: 0.3, pinRx: -1.45, pinY: -1.7,
      cityOn: 1, rise: 0.05, cz: 0, cbase: -5.4, clane: 1.6, clit: 0, cfog: 0.026, dof: 0, turn: 0, arms: 0,
      sys: 0, sp: 0, bg: 0, veil: 0, nk: 1.45,
    };
    const cam = { ...HOME, y: 9, ty: 1.2 };
    let bg = "#BFEA5A", veil = "#BFEA5A";
    const intro = gsap.fromTo(s, { glow: 0 }, { glow: 1, duration: 2.2, ease: "power2.out", paused: true });
    // opening crane: the camera sinks to street level while the city grows and switches its lights on
    const crane = gsap.timeline({ paused: true }).to(cam, { y: 0.2, ty: 3.5, duration: 3.4, ease: "power3.out" }, 0.1).to(s, { rise: 1, clit: 1, duration: 3.2, ease: "power3.out" }, 0.25);
    const rise = gsap.from(copy.current!.querySelectorAll("[data-in]"), { y: 34, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.09, clearProps: "all", paused: true });
    const waits = [lift.when(() => { intro.play(); crane.play(); }), clear.when(() => rise.play())];

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: window.matchMedia("(pointer: coarse)").matches ? 0.35 : true },
      onUpdate: () => {
        const T = tl.time();
        setCue(Object.keys(CUES).find((k) => T >= CUES[k][0] && T < CUES[k][1]) ?? "");
        const i = clamp(Math.floor((T - 66) / 7), 0, 3);
        if (hover.current < 0) setLayer(i);
        active.current = T > 62 && T < 93 ? i : -1;
        // ground colours are picked by time, so scrubbing backwards is always right
        bg = T < 228.5 ? "#BFEA5A" : T < 263 ? "#F5F5F0" : "#BFEA5A";
        veil = T < 130 || (T > 180 && T < 193) || T > 340 ? "#BFEA5A" : "#08090B";
        document.documentElement.dataset.film = isLight(T) ? "light" : "dark";
        const n = rail.current, k = SCENES.findIndex((c) => T < c.until);
        if (n) { n.style.setProperty("--at", String(clamp(T / (END - 6)))); n.querySelectorAll("button").forEach((b, j) => b.toggleAttribute("data-on", j === k)); n.style.opacity = T > 14 && T < 350 ? "1" : "0"; }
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

    /* 2. three products, each on its own stage in the world it works in */
      .set(s, { ph: 0, hall: 1, glow: 0, cityOn: 0 }, 107.2)
      .set(cam, { x: 0, y: 1.6, z: 26, tx: 0, ty: -0.2, tz: -9, fov: 56, roll: 0, calm: 1 }, 107.2)
      .to(s, { veil: 0, duration: 3 }, 107.6)
      .to(cam, { x: 6.6, y: 1.7, z: 5.4, ty: 0.1, fov: 46, sx: -0.4, duration: 8, ease: "power3.out" }, 107.4)
      .to(s, { o0: 1, duration: 11 }, 110)
      .to(cam, { x: -1.4, y: 0.6, z: 5.6, sx: -0.44, duration: 17, ease: "sine.inOut" }, 115.4)
      .to(cam, { x: -8.3, y: 3.3, z: -10, tx: -5, ty: 0.4, tz: -27, sx: 0, duration: 6, ease: "power2.in" }, 132.4)
      .to(cam, { x: -6.6, y: 1.9, z: -23.5, tx: 0, ty: 0.7, tz: -36, sx: 0.3, duration: 6, ease: "power2.out" }, 138.4)
      .to(s, { f: 1, duration: 8 }, 133).to(s, { o1: 1, duration: 11 }, 139)
      .to(cam, { x: 2.2, y: 0.7, z: -21.8, duration: 17, ease: "sine.inOut" }, 144.4)
      .to(cam, { x: 8.3, y: 3.6, z: -37, tx: 5, ty: 0.8, tz: -54, sx: 0, duration: 6, ease: "power2.in" }, 161.4)
      .to(cam, { x: -4.5, y: 5.2, z: -49.5, tx: 0, ty: 0.7, tz: -63, sx: -0.4, fov: 48, duration: 6, ease: "power2.out" }, 167.4)
      .to(s, { f: 2, duration: 8 }, 162).to(s, { o2: 1, duration: 11 }, 168)
      .to(cam, { x: 1.8, y: 1.1, z: -48.6, ty: 0.75, duration: 13, ease: "sine.inOut" }, 172)
      /* into the light of the script tag */
      .to(cam, { x: 0, y: 0.55, ty: 0.55, z: -62.6, sx: 0, duration: 4, ease: "power3.in" }, 185)
      .to(s, { veil: 1, duration: 1.4 }, 187.9)

    /* 3. a product flies together: dolly zoom, parts arriving from behind the lens */
      .set(s, { hall: 0, win: 1, arms: 0, cityOn: 1, cbase: -5.6, clane: 8.5, cz: 0, cfog: 0.022 }, 189.6)
      .to(s, { arms: 1, duration: 5, ease: "power3.out" }, 190.4).to(s, { arms: 0, duration: 4, ease: "power2.in" }, 204).to(s, { cz: 6, duration: 18 }, 189.6)
      .set(cam, { x: 0, y: 0, z: 5.6, tx: 0, ty: 0, tz: 0, fov: 78, sy: -0.02, calm: 1 }, 189.6)
      .to(s, { veil: 0, duration: 1.2 }, 189.6)
      .to(s, { winP: 1, duration: 11 }, 189.6)
      .to(cam, { z: 19, fov: 27, duration: 11.5, ease: "power2.inOut" }, 189.8)
      .to(s, { winR: -0.28, duration: 15, ease: "power2.out" }, 189.6)
      .to(s, { winP: 0.12, duration: 4, ease: "power2.in" }, 206)

    /* 4. lime: a macro run along the chain, then back to see all of it */
      .to(s, { bg: 1, duration: 1.8, ease: "power2.in" }, 206.6)
      .set(s, { win: 0, chain: 1, cityOn: 0, dof: 1, turn: 0 }, 209).to(s, { turn: 5, duration: 20 }, 209).to(s, { dof: 0.35, duration: 6 }, 217)
      .set(cam, { x: -9.5, y: -2.13, z: 4.3, tx: -8.2, ty: -1.84, tz: 0, fov: 40, roll: 0.22, sy: 0 }, 209)
      .to(cam, { x: 4.6, y: 1.03, tx: 5.8, ty: 1.3, duration: 9.4, ease: "sine.inOut" }, 209)
      .to(cam, { roll: -0.1, duration: 9.4 }, 209)
      .to(cam, { x: 0, y: 0, z: 17, tx: 0, ty: 0, fov: 34, roll: 0, duration: 6.6, ease: "power3.inOut" }, 216.4)
      .to(s, { chainR: -1.02, duration: 12, ease: "power1.out" }, 217)

    /* 5. white room: start inside the rings and pull out */
      .to(cam, { z: 1.4, duration: 2.4, ease: "power3.in" }, 227)
      .set(s, { chain: 0, gyro: 1, dof: 0, turn: 0 }, 229).to(s, { turn: 6, duration: 18 }, 229)
      .set(cam, { x: 0.2, y: 0.5, z: 1.75, tx: 5, ty: 0.4, tz: 1, fov: 96, roll: 0.35 }, 229.4)
      .to(cam, { x: 3.2, y: 1.2, z: 5, tx: 0, ty: 0, tz: 0, fov: 60, roll: 0.1, duration: 4.4, ease: "power1.in" }, 229.6)
      .to(cam, { x: 0, y: 0, z: 18.6, fov: 30, roll: 0, sx: -0.5, duration: 6, ease: "power3.out" }, 234)

    /* 6. low over a field of pins, which tilts up and turns out to be a tick */
      .to(s, { bg: 0, duration: 1.6 }, 246.4)
      .set(s, { gyro: 0, pins: 1, dof: 1 }, 247.6).to(s, { dof: 0, duration: 6 }, 256)
      .set(cam, { x: 1.6, y: -0.35, z: 7, tx: 0, ty: -1.1, tz: -4, fov: 58, sx: 0, roll: -0.12 }, 247.6)
      .to(cam, { x: -0.8, y: 0.1, z: 1.9, ty: -1.4, roll: 0.05, duration: 8.6, ease: "sine.inOut" }, 247.6)
      .to(cam, { x: 0, y: 0, z: 19, tx: 0, ty: 0, tz: 0, fov: 31, roll: 0, sx: 0.44, duration: 8, ease: "power3.inOut" }, 255.6)
      .to(s, { pinRx: -0.1, pinY: 0, duration: 8, ease: "power3.inOut" }, 255.4)
      .to(s, { pinP: 1, duration: 6 }, 258.5)

    /* 7. the process: a storm of scraps becomes a plan, a tower, a running system */
      .to(s, { veil: 1, duration: 1.4 }, 269)
      .to(cam, { ty: 9, duration: 2, ease: "power2.in" }, 268.6)
      .set(s, { pins: 0, sys: 1, sp: 0, cityOn: 0, dof: 0 }, 270.6)
      .set(cam, { x: 0, y: 0, z: 0.2, tx: -4, ty: 0.5, tz: -6, fov: 74, sx: 0, roll: 0.08, calm: 1 }, 270.6)
      .to(s, { veil: 0, duration: 2 }, 271)
      .to(cam, { tx: 5, ty: -0.4, roll: -0.05, duration: 15, ease: "sine.inOut" }, 270.6)
      .to(s, { sp: 1, duration: 11 }, 284.5)
      .to(cam, { x: 0, y: 0, z: 25, tx: 0, ty: 0, tz: 0, fov: 38, roll: 0, sy: 0.24, duration: 10, ease: "power2.inOut" }, 284.5)
      .to(cam, { x: 5, z: 23, duration: 11, ease: "sine.inOut" }, 294.5)
      .to(s, { sp: 2, duration: 13 }, 305.5)
      .to(cam, { x: 10.5, y: -4.2, z: 13, tx: 0, ty: 1.4, fov: 46, sy: 0, sx: -0.3, duration: 8, ease: "power2.inOut" }, 305)
      .to(cam, { x: -8.5, y: -1.5, z: 14.5, ty: 0.8, duration: 16, ease: "sine.inOut" }, 313)
      .set(s, { cityOn: 1, cbase: -30, clane: 5.5, cz: 0, cfog: 0.017, clit: 1.7 }, 326).to(s, { cbase: -5.9, duration: 12, ease: "power3.out" }, 327)
      .to(s, { sp: 3, duration: 9 }, 328.5)
      .to(cam, { x: 0, y: 7.5, z: 32, tx: 0, ty: 0.8, fov: 44, sx: 0, sy: 0.3, duration: 9, ease: "power2.inOut" }, 328.5)
      .to(cam, { x: 7, y: 9.5, z: 30, duration: 9, ease: "sine.inOut" }, 337.5)
      /* up over the roof, then down into its core */
      .to(cam, { x: 0.3, y: 20, z: 3, ty: 8, sy: 0, duration: 6, ease: "power2.inOut" }, 346)
      .to(cam, { x: 0.02, y: 9.7, z: 0.05, ty: 6, duration: 4.6, ease: "power3.in" }, 351.4)
      .to(s, { veil: 1, duration: 1.5 }, 354.5)
      .set(s, { bg: 1, sys: 0, cityOn: 0 }, 356.4).set({}, {}, END);

    const off = drive(el, ({ vh, wide, narrow, t }) => {
      const T = tl.time(), scene = T > 107.2;
      Object.assign(world.wave, { y: s.wy, a: s.wa, w: s.ww, glow: s.glow, plan: s.plan });
      Object.assign(world.cam, cam);
      Object.assign(world.bg, { c: bg, k: s.bg }); Object.assign(world.veil, { c: veil, k: s.veil });
      if (narrow && scene) {
        // portrait: a wider lens, the picture in the upper part, captions below
        const c = world.cam, riding = s.sys > 0 && T < 290;
        c.fov = (2 * Math.atan(Math.tan((c.fov * Math.PI) / 360) * mix(1, riding ? 1.35 : 1.75, clamp((c.z - 2) / 9) || (riding ? 1 : 0))) * 180) / Math.PI;
        c.sx = 0; c.sy = T > 189 ? 0.26 : 0.3;
      }
      if (s.ph) {
        const fit = Math.min(1, wide / 3.6), dive = clamp((T - 93) / 6);
        Object.assign(world.phone, {
          on: 1, scan: s.scan, draw: s.draw, rx: s.rx, ry: s.ry, open: s.open,
          s: s.s * mix(fit * (narrow ? 0.84 - s.x * 0.14 : 1), 1, dive), x: narrow ? 0 : s.x * Math.min(wide * 0.2, 3.6), y: s.y + (narrow ? 1.05 + s.x : 0) * (1 - dive),
          focus: hover.current >= 0 ? hover.current : active.current,
        });
      }
      Object.assign(world.gallery, { on: s.hall, f: s.f, hall: s.hall > 0, open: [s.o0, s.o1, s.o2] });
      const o = world.obj;
      const base = world.city;
      Object.assign(base, { on: s.cityOn, rise: s.rise * (s.sys ? 1.5 : s.win ? 1.25 : 1), z: s.cz, base: s.cbase, lane: s.clane, lit: s.clit, fog: s.cfog, scale: s.sys ? 1.5 : 1 });
      Object.assign(world.set, { arch: s.hall, arms: s.win * s.arms, gears: s.chain, arena: s.gyro, turn: s.turn, dust: (s.hall ? 0.9 : 0.7) * (1 - s.bg) });
      Object.assign(world.fx, { bloom: s.ph && s.plan < 0.05 ? 0.6 : s.pins ? 0.7 : 1, dof: s.dof, haze: s.gyro ? 0.75 : s.chain ? 0.8 : s.hall ? 0.5 : 0, shadow: s.win || s.chain || s.gyro || s.pins || s.hall || s.ph ? 1 : 0 });
      if (s.win) Object.assign(o.window, { on: 1, s: 1.36, p: s.winP, pose: [0.1, s.winR, 0] });
      if (s.chain) Object.assign(o.links, { on: 1, s: 1.45, p: 1, pose: [0, 0.5 + t * 0.12, s.chainR] });
      if (s.gyro) Object.assign(o.gyro, { on: 1, s: 2.15, p: 1, pose: [0.3, t * 0.12, 0] });
      if (s.pins) Object.assign(o.pins, { on: 1, s: 2.1, p: s.pinP, y: s.pinY, pose: [s.pinRx, 0, 0] });
      if (s.sys) Object.assign(world.system, { on: 1, p: s.sp });
      world.home = true;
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
      off(); waits.forEach((f) => f()); crane.kill(); intro.kill(); rise.revert(); tl.scrollTrigger?.kill(); tl.kill(); delete document.documentElement.dataset.film;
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
        <div aria-hidden className="shade only-gl" data-on={cue !== "" && cue !== "open"} data-light={["s1", "s2"].includes(cue) ? cue : undefined} data-side={({ w0: "r", w1: "l", w2: "r", s3: "l", p0: "l", p1: "b", p2: "r", p3: "b" } as Record<string, string>)[cue]} />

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
            <article key={p.id} className={`cap ${["at-r fx-left", "at-l fx-right", "at-r fx-zoom"][k % 3]}`} {...cap(`w${k}`)}>
              <div className="still mb-6"><Screens p={p} wide /></div>
              <h2 className="t1">{p.name}</h2>
              <p className="soft mt-2">{credit(p).replace(/\.$/, "")}</p>
              <p className="mt-4 max-w-[30rem] leading-relaxed [.gl_.at-b_&]:mx-auto [.gl_&]:line-clamp-3">{p.product}</p>
              <p className="only-gl mt-4 text-[0.95rem]"><i aria-hidden className="mr-2.5 inline-block h-2 w-2 rounded-full bg-lime align-middle" />{SETS[k]}</p>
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
            <ul className="mt-6">{support.items.map((x) => <li key={x} className="border-t border-ink/15 py-2.5 max-md:hidden portrait:hidden">{x}</li>)}</ul>
            <Link href={support.href} className="btn mt-5">{support.cta}</Link>
          </article>
          <article className="cap at-bl fx-right" {...cap("s3")}><h2 className="t1 md:max-xl:!text-[3rem]">{ai.name}</h2><p className="lead mt-5 md:max-xl:landscape:!max-w-[17rem]">{ai.line}</p><Link href={ai.href} className="btn btn-line mt-7">{ai.cta}</Link></article>

          {STORY.map((p, k) => (
            <article key={p.step} className={`cap ${["at-l fx-zoom", "at-b fx-rise", "at-r fx-left", "at-b fx-zoom"][k]}`} {...cap(`p${k}`)}>
              <h2 className={k === 0 ? "t0" : "t1"}>{p.title}</h2>
              <p className="lead mt-4 [.gl_.at-b_&]:mx-auto"><span className="text-white">{p.step}. </span>{p.text}</p>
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
