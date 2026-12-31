import Link from "next/link";
import { FOUNDER, TEAM_MEMBERS } from "@/content/team";

const ALL = [{ id: "shreyansh", name: FOUNDER.name, role: "Founder", image: FOUNDER.image }, ...TEAM_MEMBERS];

/** The whole team on one plain sheet. No motion here on purpose: photo, name, role. */
export function Team() {
  return (
    <section aria-labelledby="team-h" className="light" data-ground="light">
      <div className="wrap team-wrap">
        <div className="team">
          <div className="flex flex-col justify-between gap-5">
            <h2 id="team-h" className="t3">You talk to the people who build it</h2>
            <p className="leading-relaxed text-mute">A small team with no account managers in between. <Link className="link whitespace-nowrap text-ink" href="/about">About SHRY</Link></p>
          </div>
          {ALL.map((m) => (
            <figure key={m.id}>
              {m.image
                ? <img src={m.image.replace(/\.jpe?g$/, ".webp")} alt={`${m.name}, ${m.role}`} loading="lazy" decoding="async" />
                : <div aria-hidden className="initials">{m.name.split(" ").map((w) => w[0]).join("")}</div>}
              <figcaption><span className="block font-semibold">{m.name}</span><span className="block text-mute">{m.role}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
