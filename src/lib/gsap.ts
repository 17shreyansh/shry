"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** True when the head script found WebGL2 and motion is welcome. Everything else gets the still version of the page. */
export const has3D = () => document.documentElement.classList.contains("gl");
export { gsap, ScrollTrigger };
