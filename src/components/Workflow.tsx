const FLOW = [
  { title: "Enquiry arrives", text: "Someone fills in the form on your website." },
  { title: "Sorted", text: "Tagged by topic and urgency." },
  { title: "Reply drafted", text: "Written from your own service notes." },
  { title: "A person approves", text: "Your team edits or approves the draft before anything is sent.", human: true },
  { title: "Record saved", text: "Stored in the software you already use." },
];

/** Illustrative workflow. The one step that belongs to a person is the one that is filled in. */
export function Workflow() {
  return (
    <figure>
      <ol className="grid gap-3 md:grid-cols-5">
        {FLOW.map((f) => (
          <li key={f.title} className={`tilt rounded-[20px] p-6 md:min-h-[14rem] ${f.human ? "bg-ink text-white" : "bg-card"}`}>
            <p className="t4">{f.title}</p>
            <p className={`mt-2 leading-relaxed ${f.human ? "text-white/75" : "text-mute"}`}>{f.text}</p>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-[0.95rem] text-mute">An illustrative example. Each solution is designed around the client&apos;s own process.</figcaption>
    </figure>
  );
}
