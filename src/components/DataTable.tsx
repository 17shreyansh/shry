/** A real table on wide screens; on phones each row becomes a small labelled block. */
export function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <table className="data w-full border-collapse text-left">
      <thead><tr>{head.map((h, i) => <th key={i} scope="col" className="border-b-[1.5px] border-current pb-3 pr-6 font-medium">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => i === 0
        ? <th key={i} scope="row" className="border-b border-current/15 py-4 pr-6 align-top font-medium">{c}</th>
        : <td key={i} data-l={head[i]} className="border-b border-current/15 py-4 pr-6 align-top leading-relaxed">{c}</td>)}</tr>)}</tbody>
    </table>
  );
}
