import Link from "next/link";
import { PROJECTS, type Project } from "@/content/site";

export const credit = (p: Project) =>
  p.ownedBy ? `A product of ${p.ownedBy.name}, built by Shreyansh` : p.client ? `Built for ${p.client}` : "Built by SHRY";

/** Desktop and phone screenshots on a panel tinted with the product's own colour. */
export function Screens({ p, eager = false, wide = false }: { p: Project; eager?: boolean; wide?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[clamp(16px,2vw,28px)] ${wide ? "aspect-[4/3] md:aspect-[2/1]" : "aspect-[4/3]"}`}
      style={{ background: `color-mix(in srgb, ${p.tint ?? "#BFEA5A"} 18%, #F5F5F0)` }}
    >
      {p.image && (
        <img
          className={`shot absolute ${wide ? "left-[7%] top-[13%] w-[80%] md:left-[12%] md:top-[12%] md:w-[68%]" : "left-[7%] top-[13%] w-[80%]"}`}
          src={p.image} srcSet={`${p.image.replace(".webp", "-sm.webp")} 800w, ${p.image} 1440w`} sizes={wide ? "(min-width: 768px) 66vw, 80vw" : "(min-width: 1024px) 40vw, 80vw"}
          width={1440} height={900} alt={`${p.name} on desktop`} loading={eager ? "eager" : "lazy"} decoding="async"
        />
      )}
      {p.mobile && (
        <div className={`phone absolute ${wide ? "right-[7%] top-[34%] w-[21%] md:right-[11%] md:top-[24%] md:w-[17%]" : "right-[7%] top-[34%] w-[21%]"} ${eager ? "" : "drift"}`}>
          <img src={p.mobile.replace(".webp", "-sm.webp")} width={360} height={779} alt={`${p.name} on a phone`} loading={eager ? "eager" : "lazy"} decoding="async" />
        </div>
      )}
    </div>
  );
}

export function WorkGrid({ projects = PROJECTS, feature = true }: { projects?: Project[]; feature?: boolean }) {
  return (
    <ul className="grid gap-x-8 gap-y-14 lg:grid-cols-2 lg:gap-y-20">
      {projects.map((p, i) => {
        const wide = feature && i === 0;
        return (
          <li key={p.id} className={wide ? "lg:col-span-2" : ""}>
            <Link href={`/work/${p.id}`} className="group tilt block">
              <Screens p={p} wide={wide} />
              <div className={`mt-6 grid gap-x-12 gap-y-2 ${wide ? "lg:grid-cols-12" : ""}`}>
                <div className={wide ? "lg:col-span-6" : ""}>
                  <h3 className="t3 underline decoration-transparent decoration-[3px] underline-offset-[0.2em] transition-colors duration-200 group-hover:decoration-lime">{p.name}</h3>
                  <p className="mt-1.5 text-mute">{p.kind}. {credit(p).replace(/\.$/, "")}.</p>
                </div>
                <p className={`max-w-[34rem] text-[1.05rem] leading-relaxed ${wide ? "lg:col-span-5 lg:col-start-8" : "mt-1"}`}>{p.product}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
