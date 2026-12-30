import type * as React from "react";
import type { Blueprint } from "@/lib/blueprint";

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

/** Draws the planned product as a line sketch: the right kind of screen, with a box for every module. */
export function Sketch({ b }: { b: Blueprint }) {
  const mobile = b.kind === "mobile-app", flow = b.kind === "automation" || b.kind === "integration";
  const mods = b.modules.slice(0, 6);
  const label = (s: string) => (s.length > 21 ? `${s.slice(0, 20)}…` : s);

  if (flow) return (
    <svg viewBox="0 0 560 380" className="ink w-full" role="img" aria-label={`Sketch of the flow: ${mods.map((m) => m.name).join(", ")}`}>
      {mods.map((m, k) => {
        const left = k % 2 === 0, x = left ? 30 : 330, y = 20 + Math.floor(k / 2) * 122;
        return (
          <g key={m.name} style={i(k * 3)}>
            <rect pathLength={1} x={x} y={y} width="200" height="84" rx="12" /><circle className="dot" cx={x + 24} cy={y + 26} r="6" /><text x={x + 42} y={y + 30}>{label(m.name)}</text>
            <path pathLength={1} d={`M${x + 24} ${y + 50}h130M${x + 24} ${y + 64}h84`} />
            {k < mods.length - 1 && <path pathLength={1} style={i(k * 3 + 2)} d={left ? `M${x + 200} ${y + 42}h100m-10 -7l10 7l-10 7` : `M${x + 100} ${y + 84}v18h-300v20m-7 -10l7 10l7 -10`} />}
          </g>
        );
      })}
    </svg>
  );

  const x0 = mobile ? 180 : 20, w = mobile ? 200 : 520, top = mobile ? 64 : 58;
  return (
    <svg viewBox="0 0 560 380" className="ink w-full" role="img" aria-label={`Sketch of the ${b.title.toLowerCase()}: ${mods.map((m) => m.name).join(", ")}`}>
      <rect pathLength={1} x={x0} y="10" width={w} height="360" rx={mobile ? 28 : 14} />
      {mobile ? <rect pathLength={1} style={i(1)} x="248" y="22" width="64" height="16" rx="8" /> : <path pathLength={1} style={i(1)} d="M20 42h520M36 26h8M52 26h8M68 26h8" />}
      {!mobile && b.kind !== "website" && <path pathLength={1} style={i(2)} d="M136 42v328M38 72h70M38 98h54M38 124h64M38 150h46" />}
      {!mobile && b.kind === "website" && <path pathLength={1} style={i(2)} d="M44 84h210M44 106h150M44 138h70M400 72h112v66h-112z" />}
      {mods.map((m, k) => {
        const cols = mobile ? 1 : 2, left = mobile ? 196 : b.kind === "website" ? 40 : 154, room = mobile ? 168 : 540 - left - 16, y0 = b.kind === "website" ? 164 : top;
        const rows = Math.ceil(mods.length / cols), gap = 12, bw = (room - gap * (cols - 1)) / cols, bh = Math.min(120, (356 - y0 - gap * (rows - 1)) / rows), x = left + (k % cols) * (bw + gap), y = y0 + Math.floor(k / cols) * (bh + gap);
        return (
          <g key={m.name} style={i(4 + k * 2)}>
            <rect pathLength={1} x={x} y={y} width={bw} height={bh} rx="9" /><circle className="dot" cx={x + 16} cy={y + 18} r="5" /><text x={x + 28} y={y + 22}>{label(m.name)}</text>
            {bh > 52 && <path pathLength={1} d={k % 3 === 0 ? `M${x + 16} ${y + bh - 14}l${bw * 0.2} -14l${bw * 0.2} 7l${bw * 0.24} -18` : `M${x + 16} ${y + bh - 26}h${bw * 0.6}M${x + 16} ${y + bh - 14}h${bw * 0.4}`} />}
          </g>
        );
      })}
    </svg>
  );
}
