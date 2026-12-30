import Link from "next/link";
import { SERVICES } from "@/content/services";
import { NAV, SITE } from "@/content/site";

export function Footer() {
  return (
    <footer className="on-lime overflow-hidden bg-lime">
      <div className="wrap">
        <div className="grid gap-x-8 gap-y-10 border-t-[1.5px] border-ink py-12 sm:grid-cols-2 lg:grid-cols-12">
          <p className="max-w-[24rem] text-[1.05rem] leading-relaxed lg:col-span-5">{SITE.tagline} {SITE.reach}</p>
          <nav aria-label="Services" className="lg:col-span-3">
            <ul className="space-y-2.5">
              {SERVICES.map((s) => <li key={s.slug}><Link className="hover:underline" href={`/services/${s.slug}`}>{s.shortName}</Link></li>)}
              <li><Link className="hover:underline" href="/ai-automation">AI &amp; Automation</Link></li>
            </ul>
          </nav>
          <nav aria-label="Company" className="lg:col-span-2">
            <ul className="space-y-2.5">
              {[...NAV, { href: "/contact", label: "Contact" }].map((n) => <li key={n.href}><Link className="hover:underline" href={n.href}>{n.label}</Link></li>)}
            </ul>
          </nav>
          <ul className="space-y-2.5 lg:col-span-2">
            {SITE.email && <li><a className="hover:underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>}
            {SITE.phone && <li><a className="hover:underline" href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></li>}
            {SITE.location && <li>{SITE.location}</li>}
            {SITE.socials.map((s) => <li key={s.href}><a className="hover:underline" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
          </ul>
        </div>
        <div className="flex flex-wrap justify-between gap-4 pb-8 text-sm">
          <p>© {new Date().getFullYear()} SHRY. All rights reserved.</p>
          <p className="flex gap-6"><Link href="/privacy" className="hover:underline">Privacy</Link><Link href="/terms" className="hover:underline">Terms</Link></p>
        </div>
      </div>
      <p aria-hidden className="-mb-[0.13em] select-none text-center font-display text-[36vw] font-extrabold leading-[0.72] tracking-[-0.07em]">SHRY<span className="ml-[0.03em] inline-block h-[0.17em] w-[0.17em] rounded-full bg-ink" /></p>
    </footer>
  );
}
