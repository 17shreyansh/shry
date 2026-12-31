/**
 * The link between the page and the 3D stage. Sections register an element and a driver; every frame
 * the stage resets the world, asks each on-screen section what it wants, then renders the result.
 */
export type ObjectName = "window" | "links" | "gyro" | "pins";
export const OBJECTS: ObjectName[] = ["window", "links", "gyro", "pins"];

export type World = {
  /** Lit horizon in screen units: height, crest height, crest centre, crest width, brightness. */
  wave: { y: number; a: number; c: number; w: number; glow: number; plan: number };
  phone: { on: number; scan: number; draw: number; rx: number; ry: number; rz: number; x: number; y: number; s: number; open: number; focus: number };
  /** `hall` strings the screens along a corridor for the camera to fly through; otherwise they curve round the viewer. */
  gallery: { on: number; f: number; hall: boolean; open: number[] };
  /** Each object: visibility 0-1, position in world units, scale, and its own 0-1 progress. */
  obj: Record<ObjectName, { on: number; x: number; y: number; s: number; p: number; pose: [number, number, number] | null }>;
  /** Scraps, plan, tower, running system: `p` goes 0 to 3. */
  system: { on: number; p: number; x: number; y: number; s: number; spin: number };
  /** The team. `want` is who the visitor points at (-1 nobody); the stage writes back who the ball is with and where everyone is on screen. */
  people: { on: number; y: number; s: number; narrow: boolean; want: number; at: number; screen: { x: number; y: number; w: number; h: number }[] };
  /** The visitor's plan as a model. `items` are module names; raise `version` to rebuild. */
  plot: { on: number; x: number; y: number; s: number; items: string[]; version: number };
  /** What the pin board shows once it settles. "tick" is drawn, anything else is set in type. */
  glyph: string;
  /** True once the home page is open, so its pictures are worth loading. */
  home: boolean;
  /** Camera. `sx`/`sy` are lens shifts: they slide the picture across the frame without changing perspective. */
  cam: { x: number; y: number; z: number; tx: number; ty: number; tz: number; fov: number; roll: number; sx: number; sy: number; calm: number };
  /** The city: how tall it stands, how far it has travelled, its ground, the clear lane, and a shockwave (`rip` strength, `rad` radius). */
  city: { on: number; rise: number; z: number; base: number; lane: number; rip: number; rad: number; scale: number; cx: number; cz: number; lit: number; fog: number };
  /** Set pieces, 0 or 1 (arms slide in). `work` lets the arms follow the parts; `turn` drives gears and arena. */
  set: { arch: number; arms: number; work: number; gears: number; arena: number; dust: number; turn: number; ax: number };
  /** Camera look: lens blur strength, focus distance (0 = whatever the camera looks at), haze, glow. */
  fx: { dof: number; focus: number; haze: number; bloom: number; shadow: number };
  /** Flat ground behind the scene, and a flat colour in front of it for cuts. */
  bg: { c: string; k: number };
  /** A second flat ground below height `y` (0 bottom, 1 top), for when two sections share the screen. */
  split: { c: string; k: number; y: number };
  veil: { c: string; k: number };
  word: { on: number; y: number; s: number };
  /** The canvas itself: inset (0 = full bleed) and vertical offset in px. */
  frame: { inset: number; top: number; visible: boolean };
};

/** Distance at which a 30 degree lens sees exactly 10 world units top to bottom. */
export const DIST = 5 / Math.tan(Math.PI / 12);
export const HOME = { x: 0, y: 0, z: DIST, tx: 0, ty: 0, tz: 0, fov: 30, roll: 0, sx: 0, sy: 0, calm: 1 };
export const CITY = { on: 0, rise: 1, z: 0, base: -5.2, lane: 2.4, rip: 0, rad: 0, scale: 1, cx: 0, cz: 0, lit: 1, fog: 0.028 };
const idle = () => ({ on: 0, x: 0, y: 0, s: 1, p: 1, pose: null });
export const world: World = {
  wave: { y: 0, a: 0, c: 0.5, w: 0.4, glow: 0, plan: 0 },
  phone: { on: 0, scan: 2, draw: 1, rx: 0, ry: 0, rz: 0, x: 0, y: 0, s: 1, open: 0, focus: -1 },
  gallery: { on: 0, f: 0, hall: false, open: [0, 0, 0] },
  obj: { window: idle(), links: idle(), gyro: idle(), pins: idle() },
  system: { on: 0, p: 0, x: 0, y: 0, s: 1, spin: 0 },
  people: { on: 0, y: 0, s: 1, narrow: false, want: -1, at: 0, screen: [] },
  plot: { on: 0, x: 0, y: 0, s: 1, items: [], version: 0 },
  glyph: "tick",
  home: false,
  cam: { ...HOME },
  city: { ...CITY },
  set: { arch: 0, arms: 0, work: 0, gears: 0, arena: 0, dust: 0, turn: 0, ax: 0 },
  fx: { dof: 0, focus: 0, haze: 0, bloom: 1, shadow: 0 },
  bg: { c: "#BFEA5A", k: 0 },
  split: { c: "#F5F5F0", k: 0, y: 0 },
  veil: { c: "#BFEA5A", k: 0 },
  word: { on: 0, y: 0, s: 1 },
  frame: { inset: 0, top: 0, visible: true },
};

export function resetWorld() {
  Object.assign(world.wave, { y: -0.45, a: 0.1, c: 0.5, w: 0.36, glow: 0, plan: 0 });
  Object.assign(world.phone, { on: 0, scan: 2, draw: 1, rx: 0, ry: 0, rz: 0, x: 0, y: 0, s: 1, open: 0 });
  world.gallery.on = 0; world.gallery.hall = false;
  Object.assign(world.cam, HOME);
  Object.assign(world.city, CITY);
  Object.assign(world.set, { arch: 0, arms: 0, work: 0, gears: 0, arena: 0, dust: 0.8, turn: 0, ax: 0 });
  Object.assign(world.fx, { dof: 0, focus: 0, haze: 0, bloom: 1, shadow: 0 });
  world.bg.k = 0; world.veil.k = 0;
  for (const k of OBJECTS) Object.assign(world.obj[k], idle());
  Object.assign(world.system, { on: 0, p: 0, x: 0, y: 0, s: 1, spin: 0 });
  Object.assign(world.people, { on: 0, y: 0 });
  world.plot.on = 0; world.glyph = "tick"; world.split.k = 0;
  Object.assign(world.word, { on: 0, y: 0, s: 1 });
  Object.assign(world.frame, { inset: 0, top: 0, visible: false });
}

/** Clears whatever an earlier section put on the stage, so the caller owns the whole frame. */
export function takeScene() { const home = world.home; resetWorld(); world.home = home; world.frame.visible = true; }

/** What a driver gets each frame. `wide` is the visible world width (the visible height is always 10). */
export type Info = { r: DOMRect; vh: number; vw: number; wide: number; narrow: boolean; t: number };
type Driver = { el: HTMLElement; fn: (i: Info) => void };
export const drivers = new Set<Driver>();
export function drive(el: HTMLElement, fn: Driver["fn"]) {
  const d = { el, fn };
  drivers.add(d);
  return () => { drivers.delete(d); };
}

export const input = { x: 0, y: 0, spinX: 0, spinY: 0, scrollV: 0 };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };

/** What the stage adds on top of a section's wave: pointer lean, and a wider crest on narrow screens. */
export const lean = { c: 0, a: 1, w: 1 };

/** Same curve as the shader: height of the wave (0 bottom, 1 top) at x (0-1). */
export function curve(x: number, t: number) {
  const w = world.wave;
  return w.y + w.a * lean.a * Math.exp(-(((x - w.c - lean.c) / (w.w * lean.w)) ** 2)) + 0.006 * Math.sin(x * 6 + t * 0.7) + 0.004 * Math.sin(x * 11 - t * 0.5);
}
