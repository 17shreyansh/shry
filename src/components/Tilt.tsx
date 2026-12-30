"use client";

import * as React from "react";

/** One listener for every `.tilt` card on the page. */
export function Tilt() {
  React.useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let cur: HTMLElement | null = null;
    const rest = () => { cur?.style.setProperty("--rx", "0"); cur?.style.setProperty("--ry", "0"); cur?.style.setProperty("--lit", "0"); };
    const on = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(".tilt");
      if (el !== cur) { rest(); cur = el; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--rx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--ry", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      el.style.setProperty("--lit", "1");
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);
  return null;
}
