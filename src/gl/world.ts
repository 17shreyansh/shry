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
  gallery: { on: number; f: number; hall: boolean };
  /** Each object: visibility 0-1, position in world units, scale, and its own 0-1 progress. */
  obj: Record<ObjectName, { on: number; x: number; y: number; s: number; p: number; pose: [number, number, number] | null }>;
  /** Marble run: `p` is how many of its turns the ball has rolled down. */
  track: { on: number; p: number; x: number; y: number; s: number; ride: boolean; launch: number };
  /** Camera. `sx`/`sy` are lens shifts: they slide the picture across the frame without changing perspective. */
  cam: { x: number; y: number; z: number; tx: number; ty: number; tz: number; fov: number; roll: number; sx: number; sy: number; calm: number };
  /** Chase camera on the marble run: how far behind the ball, how far outside the rail, how high. */
  chase: { lag: number; dr: number; dy: number };
  /** Flat ground behind the scene, and a flat colour in front of it for cuts. */
  bg: { c: string; k: number };
  veil: { c: string; k: number };
  word: { on: number; y: number; s: number };
  /** The canvas itself: inset (0 = full bleed) and vertical offset in px. */
  frame: { inset: number; top: number; visible: boolean };
};

/** Distance at which a 30 degree lens sees exactly 10 world units top to bottom. */
export const DIST = 5 / Math.tan(Math.PI / 12);
export const HOME = { x: 0, y: 0, z: DIST, tx: 0, ty: 0, tz: 0, fov: 30, roll: 0, sx: 0, sy: 0, calm: 1 };
const idle = () => ({ on: 0, x: 0, y: 0, s: 1, p: 1, pose: null });
export const world: World = {
  wave: { y: 0, a: 0, c: 0.5, w: 0.4, glow: 0, plan: 0 },
  phone: { on: 0, scan: 2, draw: 1, rx: 0, ry: 0, rz: 0, x: 0, y: 0, s: 1, open: 0, focus: -1 },
  gallery: { on: 0, f: 0, hall: false },
  obj: { window: idle(), links: idle(), gyro: idle(), pins: idle() },
  track: { on: 0, p: 0, x: 0, y: 0, s: 1, ride: false, launch: 0 },
  cam: { ...HOME },
  chase: { lag: 0.13, dr: 1.2, dy: 1.5 },
  bg: { c: "#BFEA5A", k: 0 },
  veil: { c: "#BFEA5A", k: 0 },
  word: { on: 0, y: 0, s: 1 },
  frame: { inset: 0, top: 0, visible: true },
};

export function resetWorld() {
  Object.assign(world.wave, { y: -0.45, a: 0.1, c: 0.5, w: 0.36, glow: 0, plan: 0 });
  Object.assign(world.phone, { on: 0, scan: 2, draw: 1, rx: 0, ry: 0, rz: 0, x: 0, y: 0, s: 1, open: 0 });
  world.gallery.on = 0; world.gallery.hall = false;
  Object.assign(world.cam, HOME);
  world.bg.k = 0; world.veil.k = 0;
  for (const k of OBJECTS) Object.assign(world.obj[k], idle());
  Object.assign(world.track, { on: 0, p: 0, x: 0, y: 0, s: 1, ride: false, launch: 0 });
  Object.assign(world.word, { on: 0, y: 0, s: 1 });
  Object.assign(world.frame, { inset: 0, top: 0, visible: false });
}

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
