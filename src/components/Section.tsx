import { Title } from "@/components/Title";

/** Every section on the site uses this frame: headline left, supporting line right, content below. */
export function Section({ id, title, lead, children, tight = false }: { id: string; title: string; lead?: React.ReactNode; children?: React.ReactNode; tight?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`wrap space ${tight ? "!pt-0" : ""}`}>
      <div className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-12">
        <h2 id={`${id}-h`} className="t2 max-w-[17ch] lg:col-span-7"><Title>{title}</Title></h2>
        {lead && <div className="lead lg:col-span-5 lg:col-start-8">{lead}</div>}
      </div>
      {children && <div className="mt-10 md:mt-16">{children}</div>}
    </section>
  );
}
