/**
 * The opening of the home page. The head script adds `html.boot` when the loader should play; `Loader` removes it.
 * `boot.p` is real loading progress, 0 to 1, written by StageHost.
 */
export const boot = { p: 0 };

/** A moment other parts of the page can wait for. Without a loader it has already happened. */
function moment() {
  const waiting = new Set<() => void>();
  let done = false;
  return {
    /** Runs `fn` when the moment comes, or right away. Returns a cancel function. */
    when(fn: () => void) {
      if (done || !document.documentElement.classList.contains("boot")) { fn(); return () => {}; }
      waiting.add(fn);
      return () => { waiting.delete(fn); };
    },
    now() { done = true; waiting.forEach((fn) => fn()); waiting.clear(); },
  };
}
/** The lime page starts to shrink: the scene behind it may move. */
export const lift = moment();
/** The big letters have left the middle of the screen: text may arrive. */
export const clear = moment();
export function finishBoot() { lift.now(); clear.now(); }
