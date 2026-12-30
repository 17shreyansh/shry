"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

type Shot = { src: string; caption: string };
const round = "grid h-11 w-11 place-items-center rounded-full bg-lime text-ink hover:bg-card";

/** Project screenshots with a keyboard-navigable viewer (native dialog). */
export function Gallery({ name, shots }: { name: string; shots: Shot[] }) {
  const box = React.useRef<HTMLDialogElement>(null);
  const [i, setI] = React.useState<number | null>(null);
  const n = shots.length;
  const go = (d: number) => setI((v) => ((v ?? 0) + d + n) % n);
  const cur = i === null ? null : shots[i];

  return (
    <>
      <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        {shots.map((s, k) => (
          <li key={s.src} className={k === 0 && n % 2 === 1 ? "md:col-span-2" : ""}>
            <button type="button" onClick={() => { setI(k); box.current?.showModal(); }} className="block w-full cursor-zoom-in text-left" aria-label={`Enlarge screenshot: ${s.caption}`}>
              <img className="shot tilt" src={s.src} srcSet={`${s.src.replace(".webp", "-sm.webp")} 800w, ${s.src} 1440w`} sizes="(min-width: 768px) 50vw, 100vw" width={1440} height={900} alt={`${name}: ${s.caption}`} loading="lazy" decoding="async" />
            </button>
            <p className="mt-4 text-mute">{s.caption}</p>
          </li>
        ))}
      </ul>
      <dialog
        ref={box} aria-label={`${name} screenshots`} onClose={() => setI(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}
        className="m-auto w-[min(94vw,80rem)] bg-transparent"
      >
        {cur && (
          <figure>
            <img src={cur.src} alt={`${name}: ${cur.caption}`} width={1440} height={900} className="h-auto max-h-[80vh] w-full rounded-xl object-contain" />
            <figcaption className="mt-4 flex items-center justify-between gap-4 text-paper">
              <span>{cur.caption}</span>
              <span className="flex shrink-0 gap-2">
                <button type="button" onClick={() => go(-1)} aria-label="Previous screenshot" className={round}><ArrowLeft size={18} /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next screenshot" className={round}><ArrowRight size={18} /></button>
                <button type="button" onClick={() => box.current?.close()} aria-label="Close" className={round}><X size={18} /></button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
