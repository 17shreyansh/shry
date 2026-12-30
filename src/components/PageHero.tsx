import * as React from "react";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/content/site";

export type Crumb = { label: string; href?: string };

/** Inner-page opener: breadcrumb, headline and the oversized full stop, optionally holding a product screen. */
export function PageHero({ path, crumbs, lines, lead, phone, actions, disc = true }: {
  path: string; crumbs: Crumb[]; lines: string[]; lead?: React.ReactNode;
  /** Phone screenshot shown inside the full stop, as on the home page. */
  phone?: string; actions?: React.ReactNode; disc?: boolean;
}) {
  const last = lines.length - 1;
  return (
    <section className="wrap pb-[clamp(3.5rem,7vw,6.5rem)] pt-32 md:pt-40">
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: SITE.url + (c.href ?? path) })) }} />
      <nav aria-label="Breadcrumb" className="mb-8 text-[0.95rem] text-mute md:mb-12">
        <ol className="flex flex-wrap gap-2">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {c.href ? <Link href={c.href} className="hover:text-ink hover:underline">{c.label}</Link> : <span aria-current="page" className="text-ink">{c.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <div className="flex items-end justify-between gap-10">
        <h1 className="t1 min-w-0 md:-mb-[0.14em]">
          {lines.map((l, i) => {
            const end = i === last && l.endsWith(".");
            return <span key={l} className="block">{end ? l.slice(0, -1) : l}{end && <><span className="sr-only">.</span><i aria-hidden className={`stop !animate-none ${disc ? "lg:hidden" : ""}`} /></>}</span>;
          })}
        </h1>
        {disc && (
          <div aria-hidden className="relative hidden aspect-square w-[clamp(15rem,25vw,24rem)] shrink-0 overflow-hidden rounded-full bg-lime lg:block">
            {phone && <div className="phone absolute left-[27%] top-[15%] w-[46%]"><img src={phone} width={360} height={779} alt="" /></div>}
          </div>
        )}
      </div>
      {(lead || actions) && (
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 md:mt-12">
          {lead && <div className="lead">{lead}</div>}
          {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
      )}
    </section>
  );
}
