/** A sequence drawn as stops along a line. Used wherever order matters. */
export function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className={`grid gap-y-0 md:gap-x-8 ${items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 md:gap-y-12 lg:grid-cols-4"}`}>
      {items.map((s) => (
        <li key={s.title} className="relative border-l border-line pb-10 pl-8 last:pb-0 md:border-l-0 md:pb-0 md:pl-0 md:pt-9">
          <span aria-hidden className="draw absolute inset-x-0 top-0 hidden h-[2px] bg-gradient-to-r from-ink via-[#2b50f0] to-[#6fe0d2] md:block" />
          <span aria-hidden className="absolute -left-[11.5px] top-0 h-[22px] w-[22px] rounded-full border-[5px] border-ink bg-lime md:-top-[10px] md:left-0" />
          <h3 className="t4">{s.title}</h3>
          <p className="mt-2 max-w-[30rem] leading-relaxed text-mute md:pr-4">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
