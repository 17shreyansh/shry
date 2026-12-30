"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { NAV } from "@/content/site";
import { SERVICES } from "@/content/services";

function Logo() {
  return (
    <Link href="/" aria-label="SHRY, home" className="inline-flex items-baseline font-display text-[1.6rem] font-semibold tracking-[-0.05em]">
      SHRY<span className="ml-[3px] h-[7px] w-[7px] rounded-full bg-lime" aria-hidden />
    </Link>
  );
}

const SUB = [
  ...SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.shortName })),
  { href: "/ai-automation", label: "AI & Automation" },
];

export function Nav() {
  const pathname = usePathname();
  const [light, setLight] = React.useState(false);
  const [solid, setSolid] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [sub, setSub] = React.useState(false);
  const menu = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      let l = false;
      document.querySelectorAll("[data-ground=light]").forEach((e) => { const r = e.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) l = true; });
      const fr = document.querySelector("[data-frame]")?.getBoundingClientRect();
      const card = !!fr && document.documentElement.classList.contains("gl") && fr.bottom < window.innerHeight * 1.3 && fr.bottom > 0;
      setLight(l || card); setSolid(l && !card);
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 160); last = y; }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);

  React.useEffect(() => { setSub(false); setHidden(false); menu.current?.close(); }, [pathname]);

  const active = (href: string) =>
    pathname === href || pathname.startsWith(href + "/") || (href === "/services" && pathname === "/ai-automation");
  const cls = (href: string) => `py-2 underline decoration-2 underline-offset-[0.45em] transition-colors ${active(href) ? "decoration-current" : "decoration-transparent hover:decoration-current"}`;
  const close = () => menu.current?.close();

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[transform,color,background-color] duration-500 focus-within:translate-y-0 ${light ? "text-ink" : "text-white"} ${solid ? "bg-paper/95" : ""} ${hidden ? "-translate-y-full" : ""}`}>
      <div className="wrap flex h-[4.5rem] items-center justify-between">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-9 lg:flex">
          {NAV.map((n) => n.href === "/services" ? (
            <div
              key={n.href} className="relative"
              onMouseEnter={() => setSub(true)} onMouseLeave={() => setSub(false)} onFocus={() => setSub(true)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSub(false); }}
              onKeyDown={(e) => { if (e.key === "Escape") setSub(false); }}
            >
              <Link href={n.href} className={cls(n.href)}>{n.label}</Link>
              <div className={`absolute -left-5 top-full pt-3 ${sub ? "" : "invisible"}`}>
                <ul className="w-[17rem] rounded-2xl bg-card p-2 text-ink shadow-[0_0_0_1px_#D5DAE5,0_20px_40px_-20px_rgb(8_11_20/0.3)]">
                  {SUB.map((s) => <li key={s.href}><Link href={s.href} className="block rounded-xl px-4 py-2.5 hover:bg-ink hover:text-white">{s.label}</Link></li>)}
                </ul>
              </div>
            </div>
          ) : <Link key={n.href} href={n.href} className={cls(n.href)}>{n.label}</Link>)}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/contact" className={`btn !min-h-[2.75rem] !px-5 !py-2 max-sm:hidden ${light ? "" : "!bg-white !text-ink hover:!bg-lime"}`}>Discuss a project</Link>
          <button type="button" onClick={() => menu.current?.showModal()} aria-label="Open menu" className="grid h-11 w-11 place-items-center rounded-full border border-current lg:hidden"><Menu size={20} /></button>
        </div>
      </div>

      <dialog ref={menu} aria-label="Menu" className="m-0 h-[100dvh] w-screen overflow-y-auto bg-void text-white">
        <div className="wrap flex min-h-full flex-col pb-8">
          <div className="flex h-[4.5rem] shrink-0 items-center justify-end">
            <button type="button" onClick={close} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border border-current"><X size={20} /></button>
          </div>
          <nav aria-label="Mobile" className="mt-4 flex-1">
            <ul className="space-y-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={close} className="t1 block py-1 !text-[3.1rem]">{n.label}</Link>
                  {n.href === "/services" && <ul className="mb-3 mt-1">{SUB.map((s) => <li key={s.href}><Link href={s.href} onClick={close} className="block py-2 text-[1.1rem]">{s.label}</Link></li>)}</ul>}
                </li>
              ))}
            </ul>
          </nav>
          <Link href="/contact" onClick={close} className="btn mt-8 w-full !bg-white !text-ink">Discuss a project</Link>
        </div>
      </dialog>
    </header>
  );
}
