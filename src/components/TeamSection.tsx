"use client";

import * as React from "react";
import { FOUNDER, TEAM_MEMBERS } from "@/content/team";
import { Section } from "@/components/Section";

const ALL = [{ id: "shreyansh", name: FOUNDER.name, role: "Founder", image: FOUNDER.image, info: FOUNDER.tagline }, ...TEAM_MEMBERS];

/** The team as a line-up: hover, tap or tab to someone and they step forward. */
export function TeamSection({ full = false, title, lead }: { full?: boolean; title: string; lead: React.ReactNode }) {
  const people = full ? ALL.slice(1) : ALL;
  const [on, setOn] = React.useState(0);
  return (
    <Section id="team" title={title} lead={lead}>
      <div className="lineup">
        {people.map((m, i) => (
          <button key={m.id} type="button" aria-expanded={on === i} aria-label={`${m.name}, ${m.role}`} onClick={() => setOn(i)} onFocus={() => setOn(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }}>
            {m.image
              ? <img src={m.image.replace(/\.jpe?g$/, ".webp")} alt="" loading="lazy" decoding="async" />
              : <span aria-hidden className="absolute inset-0 grid place-items-center bg-lime font-display text-[clamp(4rem,9vw,9rem)] font-extrabold tracking-[-0.06em] text-ink max-md:text-[3rem]">{on === i ? m.name.split(" ").map((w) => w[0]).join("") : ""}</span>}
            <span className="tab" style={m.image ? undefined : { color: "#08090B", textShadow: "none" }}>{m.name}</span>
            <span className="who"><span className="t3 block">{m.name}</span><span className="mt-1 block">{m.role}</span><span className="mt-3 block max-w-[24rem] leading-relaxed text-white/80">{m.info}</span></span>
          </button>
        ))}
      </div>
    </Section>
  );
}
