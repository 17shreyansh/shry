"use client";

import * as React from "react";
import Link from "next/link";
import { gsap, has3D } from "@/lib/gsap";
import { clamp, drive, world, type ObjectName } from "@/gl/world";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/content/site";

export type Crumb = { label: string; href?: string };
export type Exhibit = ObjectName | "phone" | "inside" | "system" | number;

/** Inner-page opener on the dark stage, with one 3D exhibit. A number shows that project's screens. */
export function PageHero({ path, crumbs, lines, lead, exhibit, actions, compact = false }: {
  path: string; crumbs: Crumb[]; lines: string[]; lead?: React.ReactNode; exhibit?: Exhibit; actions?: React.ReactNode; compact?: boolean;
}) {
  const root = React.useRef<HTMLElement>(null);
  const project = typeof exhibit === "number";

  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el || !has3D()) return;
    const s = { in: 0, glow: 0 };
    const a = gsap.to(s, { in: 1, glow: 1, duration: 1.7, ease: "power3.out", delay: 0.1 });
    const b = gsap.from(el.querySelectorAll("[data-in]"), { y: 30, opacity: 0, filter: "blur(10px)", duration: 1.1, ease: "power3.out", stagger: 0.07, clearProps: "all" });
    const off = drive(el, ({ r, vh, wide, narrow }) => {
      const gone = clamp(-r.top / Math.max(1, r.height)), lift = gone * 3.4;
      Object.assign(world.wave, { y: -0.21 + 0.08 * s.in + gone * 0.2, a: 0.15, w: 0.42, glow: s.glow });
      Object.assign(world.city, { on: 1, rise: 0.15 + 0.95 * s.in, base: -6.4 + gone * 4, lane: narrow ? 1 : 2.5, z: s.in * 5 + gone * 9, lit: s.in * 0.5, fog: 0.027 });
      if (exhibit === undefined) return;
      world.fx.shadow = project ? 0 : 1;
      const x = narrow ? 0 : wide * 0.235, y = (narrow ? 2.1 : 0.35) + lift - (1 - s.in) * 3, k = narrow ? Math.min(0.55, wide / 10) : 1;
      if (project) { world.cam.sy = narrow ? 0.12 : 0.17; world.gallery.on = s.in * clamp(1.3 - gone * 1.4); world.gallery.f = (exhibit as number) + (1 - s.in) * -0.9 + gone * 0.35; }
      else if (exhibit === "phone" || exhibit === "inside") Object.assign(world.phone, { on: 1, scan: -0.1 + s.in * 1.4, ry: -0.55 - (1 - s.in) * 2 - gone * 0.7, rx: 0.12, x, y, s: (exhibit === "inside" ? 1.12 : 1.36) * k, open: exhibit === "inside" ? s.in * 0.92 : gone * 0.8, focus: -1 });
      else if (exhibit === "system") Object.assign(world.system, { on: 1, p: s.in * 2 + gone, x, y: y - 0.35 * k, s: 0.37 * k, spin: performance.now() / 6000 });
      else Object.assign(world.obj[exhibit as ObjectName], { on: s.in, x, y, s: ({ window: 1.05, links: 0.86, gyro: 1.5, pins: 1.08 }[exhibit as ObjectName]) * k, p: s.in * 1.2 });
    });
    return () => { off(); a.kill(); b.revert(); };
  }, [exhibit, project]);

  return (
    <section ref={root} className={`dark flex flex-col ${compact ? "" : project ? "min-h-[100svh]" : "min-h-[88svh] md:min-h-[100svh]"}`}>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: SITE.url + (c.href ?? path) })) }} />
      <div className={`wrap flex flex-1 flex-col pb-[clamp(3rem,8svh,6rem)] ${compact || exhibit === undefined ? "pt-28 md:pt-40" : "justify-end pt-28 [.gl_&]:max-md:pt-[46svh]"}`}>
        <nav data-in aria-label="Breadcrumb" className="soft mb-6 text-[0.95rem]">
          <ol className="flex flex-wrap gap-2">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? <Link href={c.href} className="hover:text-white hover:underline">{c.label}</Link> : <span aria-current="page" className="text-white">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 data-in className={project ? "t2" : "t1 md:max-w-[62%]"}>{lines.map((l) => <span key={l} className="block">{l.replace(/\.$/, "")}</span>)}</h1>
        {(lead || actions) && (
          <div data-in className="mt-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
            {lead && <div className="lead">{lead}</div>}
            {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
