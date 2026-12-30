import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICES } from "@/content/services";

const ROWS = [
  ...SERVICES.map((s) => ({ href: `/services/${s.slug}`, name: s.shortName, line: s.tagline, items: s.includes.map((i) => i.title) })),
  { href: "/ai-automation", name: "AI & Automation", line: "AI inside workflows you already run, with a person reviewing what matters.", items: ["Enquiry sorting", "Reply drafts", "Form-to-tool sync", "Routine reports"] },
];

export function ServiceRows() {
  return (
    <ul className="rows">
      {ROWS.map((r) => (
        <li key={r.href}>
          <Link href={r.href} className="fill-row group py-8 transition-[padding] duration-500 ease-out hover:px-5 md:py-10 md:hover:px-8">
            <div className="grid items-start gap-x-12 gap-y-4 lg:grid-cols-12">
              <h3 className="t3 lg:col-span-6">{r.name}</h3>
              <div className="lg:col-span-5">
                <p className="text-[1.08rem] leading-relaxed">{r.line}</p>
                <p className="mt-2 leading-relaxed text-mute group-hover:text-ink">{r.items.join(", ")}</p>
              </div>
              <ArrowRight aria-hidden size={28} strokeWidth={1.75} className="hidden justify-self-end transition-transform duration-500 group-hover:translate-x-1 lg:block" />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
