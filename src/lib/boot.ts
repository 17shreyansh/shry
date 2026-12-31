/**
 * The opening of the home page. The head script adds `html.boot` when the loader should play; `Loader` removes it.
 * `boot.p` is real loading progress, 0 to 1, written by StageHost.
 */
export const boot = { p: 0 };
const waiting = new Set<(booted: boolean) => void>();
let opened = false;

/** Runs `fn(true)` when the loader starts to lift, or `fn(false)` right away when there is none. Returns a cancel function. */
export function whenOpen(fn: (booted: boolean) => void) {
  if (opened || !document.documentElement.classList.contains("boot")) { fn(false); return () => {}; }
  waiting.add(fn);
  return () => { waiting.delete(fn); };
}
export function open() { opened = true; waiting.forEach((fn) => fn(true)); waiting.clear(); }
