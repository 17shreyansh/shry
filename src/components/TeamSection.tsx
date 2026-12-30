import { FOUNDER, TEAM_MEMBERS } from "@/content/team";
import { Section } from "@/components/Section";

function Person({ name, role, image, info, lead = false }: { lead?: boolean; name: string; role: string; image?: string; info?: string }) {
  return (
    <li className={lead ? "col-span-2 xl:col-span-1" : ""}>
      <div className={`${lead ? "aspect-[8/5] xl:aspect-[4/5]" : "aspect-[4/5]"} tilt overflow-hidden rounded-[20px] bg-ink text-white`}>
        {image
          ? <img src={image.replace(/\.jpe?g$/, ".webp")} alt={name} loading="lazy" decoding="async" className={`h-full w-full object-cover ${lead ? "object-[50%_18%] xl:object-top" : "object-top"}`} />
          : <span aria-hidden className="flex h-full items-end p-5 font-display text-[clamp(3rem,7vw,6rem)] font-normal leading-[0.8] tracking-[-0.05em]">{name.split(" ").map((w) => w[0]).join("")}</span>}
      </div>
      <h3 className="t4 mt-4">{name}</h3>
      <p className="mt-0.5 text-mute">{role}</p>
      {info && <p className="mt-3 leading-relaxed">{info}</p>}
    </li>
  );
}

export function TeamSection({ full = false, title, lead }: { full?: boolean; title: string; lead: React.ReactNode }) {
  const people = full ? TEAM_MEMBERS : [{ ...FOUNDER, id: "shreyansh", role: "Founder", info: "" }, ...TEAM_MEMBERS.map((m) => ({ ...m, info: "" }))];
  return (
    <Section id="team" title={title} lead={lead}>
      <ul className={`grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 ${full ? "md:grid-cols-3" : "md:grid-cols-4 xl:grid-cols-7 xl:gap-x-4"}`}>
        {people.map((m) => <Person key={m.id} name={m.name} role={m.role} image={m.image} info={m.info} lead={m.id === "shreyansh"} />)}
      </ul>
    </Section>
  );
}
