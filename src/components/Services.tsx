import Link from "next/link";
import { SERVICES } from "@/content/services";

const CTA = { build: "See what we build", connect: "See how we connect tools", operate: "See how we support you" };
export const SERVICE_ROWS = [
  ...SERVICES.map((s) => ({ href: `/services/${s.slug}`, name: s.shortName, line: s.tagline, cta: CTA[s.slug], items: s.includes.map((i) => i.title) })),
  { href: "/ai-automation", name: "AI & Automation", line: "AI inside workflows you already run, with a person reviewing what matters.", cta: "See where AI helps", items: ["Enquiry sorting", "Reply drafts", "Form-to-tool sync", "Routine reports"] },
];

export function ServiceRows() {
  return (
    <ul className="rows">
      {SERVICE_ROWS.map((r) => (
        <li key={r.href}>
          <Link href={r.href} className="fill-row py-9 transition-[padding,color] duration-500 ease-out hover:px-5 md:py-12 md:hover:px-8">
            <div className="grid items-start gap-x-12 gap-y-4 lg:grid-cols-12">
              <h3 className="t2 !text-[clamp(1.9rem,3.6vw,3.6rem)] lg:col-span-7">{r.name}</h3>
              <div className="lg:col-span-5">
                <p className="text-[1.08rem] leading-relaxed">{r.line}</p>
                <p className="mt-2 leading-relaxed text-mute">{r.items.join(", ")}</p>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
