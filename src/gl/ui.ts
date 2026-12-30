/** The app inside the 3D phone, drawn in code. One layout produces the finished screen, its loose cards and its blueprint. */
export const UW = 760, UH = 1624;
export const CARDS = [
  { x: 40, y: 330, w: 680, h: 470, r: 52, tag: "Revenue" },
  { x: 40, y: 830, w: 330, h: 270, r: 48, tag: "Orders" },
  { x: 390, y: 830, w: 330, h: 270, r: 48, tag: "Stock" },
  { x: 40, y: 1130, w: 680, h: 344, r: 52, tag: "Assistant" },
];
const POINTS = [0.2, 0.34, 0.28, 0.46, 0.42, 0.6, 0.55, 0.78, 0.92];
const LIME = "#BFEA5A";

export type Layer = "base" | "cards" | "plan";
export function drawUI(layer: Layer, display: string, text: string) {
  const c = document.createElement("canvas");
  c.width = UW; c.height = UH;
  const g = c.getContext("2d")!;
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const say = (s: string, x: number, y: number, size: number, col = "#fff", w = 500, f = text, align: CanvasTextAlign = "left") => {
    g.font = `${w} ${size}px ${f}`; g.fillStyle = col; g.textAlign = align; g.fillText(s, x, y);
  };

  if (layer === "plan") {
    g.strokeStyle = "rgba(240,241,230,1)"; g.fillStyle = "rgba(240,241,230,1)"; g.lineWidth = 4; g.lineJoin = "round";
    const tag = (s: string, x: number, y: number) => {
      g.font = `500 20px ${text}`; g.textAlign = "left"; const w = g.measureText(s).width + 16;
      g.fillRect(x, y - 26, w, 28); g.fillStyle = "#08090B"; g.fillText(s, x + 8, y - 6); g.fillStyle = "rgba(240,241,230,1)";
    };
    const line = (...p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    rr(270, 34, 220, 62, 31); g.stroke();
    g.strokeRect(52, 168, 420, 50); g.strokeRect(52, 236, 300, 34); rr(632, 170, 88, 88, 44); g.stroke(); tag("Heading 420 x 50", 52, 166);
    for (const k of CARDS) {
      rr(k.x, k.y, k.w, k.h, k.r); g.stroke();
      for (const [a, b] of [[k.x, k.y], [k.x + k.w, k.y], [k.x, k.y + k.h], [k.x + k.w, k.y + k.h]]) g.fillRect(a - 6, b - 6, 12, 12);
      tag(`${k.tag} ${k.w} x ${k.h}`, k.x + 44, k.y);
    }
    const a = CARDS[0]; g.strokeRect(84, 384, 190, 26); g.strokeRect(84, 424, 290, 62);
    g.setLineDash([9, 9]); for (let i = 0; i < 4; i++) line(84, 540 + i * 62, 676, 540 + i * 62); g.setLineDash([]);
    line(...POINTS.flatMap((v, i) => [84 + (i * 592) / 8, a.y + a.h - 60 - v * 220])); POINTS.forEach((v, i) => { g.strokeRect(84 + (i * 592) / 8 - 6, a.y + a.h - 66 - v * 220, 12, 12); });
    for (const k of [CARDS[1], CARDS[2]]) { g.strokeRect(k.x + 38, k.y + 44, 130, 24); g.strokeRect(k.x + 38, k.y + 84, 170, 66); line(k.x + 38, k.y + 210, k.x + 290, k.y + 210); }
    rr(84, 1178, 60, 60, 30); g.stroke(); g.strokeRect(168, 1184, 480, 24); g.strokeRect(168, 1220, 380, 24); rr(84, 1300, 300, 92, 46); g.stroke(); rr(404, 1300, 270, 92, 46); g.stroke();
    line(234, 1346, 404, 1346, 545, 1100); line(230, 800, 205, 830); line(530, 800, 555, 830);
    rr(250, 1566, 260, 12, 6); g.stroke();
    return c;
  }

  if (layer === "base") {
    const bg = g.createLinearGradient(0, 0, UW * 0.4, UH);
    bg.addColorStop(0, "#1A1C1D"); bg.addColorStop(0.5, "#0F1011"); bg.addColorStop(1, "#08090B");
    g.fillStyle = bg; g.fillRect(0, 0, UW, UH);
    const gl = g.createRadialGradient(620, 0, 0, 620, 0, 760); gl.addColorStop(0, "rgba(191,234,90,.16)"); gl.addColorStop(1, "rgba(191,234,90,0)"); g.fillStyle = gl; g.fillRect(0, 0, UW, 900);
    say("9:41", 92, 80, 32, "#fff", 600); rr(270, 34, 220, 62, 31); g.fillStyle = "#000"; g.fill();
    g.fillStyle = "#fff"; [12, 18, 24, 30].forEach((h, i) => { rr(576 + i * 11, 80 - h, 7, h, 2); g.fill(); }); rr(640, 52, 52, 27, 8); g.fill();
    say("Today", 50, 226, 70, "#F5F5F0", 650, display); say("Every branch, one screen", 52, 272, 27, "rgba(245,245,240,.66)", 400);
    rr(632, 170, 88, 88, 44); g.fillStyle = LIME; g.fill(); say("S", 676, 230, 44, "#0A0F06", 600, display, "center");
    g.fillStyle = "rgba(245,245,240,.04)"; for (const k of CARDS) { rr(k.x, k.y, k.w, k.h, k.r); g.fill(); }
    rr(250, 1566, 260, 10, 5); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
    return c;
  }

  const panel = (k: (typeof CARDS)[0], a: string, b: string) => { const f = g.createLinearGradient(k.x, k.y, k.x + k.w * 0.5, k.y + k.h); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(k.x - 2, k.y - 2, k.w + 4, k.h + 4); };
  const [rev, ord, stk, bot] = CARDS;
  panel(rev, "#2C2F2E", "#1B1D1D");
  say("Revenue this month", 84, 404, 28, "rgba(245,245,240,.72)", 400); say("₹4,82,300", 82, 482, 74, "#F5F5F0", 650, display);
  g.strokeStyle = "rgba(255,255,255,.09)"; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(84, 540 + i * 62); g.lineTo(676, 540 + i * 62); g.stroke(); }
  const pts = POINTS.map((v, i) => [84 + (i * 592) / 8, rev.y + rev.h - 60 - v * 220]);
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], m = (a + x) / 2; g.bezierCurveTo(m, b, m, y, x, y); } };
  path(); g.lineTo(676, 760); g.lineTo(84, 760); g.closePath(); const f = g.createLinearGradient(0, 500, 0, 760); f.addColorStop(0, "rgba(200,241,105,.42)"); f.addColorStop(1, "rgba(200,241,105,0)"); g.fillStyle = f; g.fill();
  path(); g.strokeStyle = LIME; g.lineWidth = 8; g.lineCap = "round"; g.stroke(); g.beginPath(); g.arc(676, pts[8][1], 15, 0, 7); g.fillStyle = "#fff"; g.fill();
  panel(ord, "#F5F5F0", "#DEDED4"); say("New orders", 78, 896, 27, "#4B4D47", 400); say("38", 76, 984, 88, "#08090B", 600, display); say("6 ready to ship", 78, 1050, 26, "#4B4D47", 400);
  panel(stk, "#C7EF68", "#B2DF4B"); say("Low stock", 428, 896, 27, "#16200A", 400); say("4", 426, 984, 88, "#08090B", 600, display); say("Reorder drafted", 428, 1050, 26, "#16200A", 400);
  panel(bot, "#3A3D3B", "#292B2A"); rr(84, 1178, 60, 60, 30); const o = g.createRadialGradient(104, 1194, 4, 114, 1208, 40); o.addColorStop(0, LIME); o.addColorStop(1, LIME); g.fillStyle = o; g.fill();
  say("Rakesh asked for 40 bags by", 168, 1206, 32, "#F5F5F0", 500); say("Friday. Send the quote?", 168, 1246, 32, "#F5F5F0", 500);
  rr(84, 1300, 300, 92, 46); g.fillStyle = "#F5F5F0"; g.fill(); say("Approve", 234, 1357, 31, "#08090B", 500, text, "center");
  rr(404, 1300, 270, 92, 46); g.strokeStyle = "rgba(245,245,240,.5)"; g.lineWidth = 3; g.stroke(); say("Edit first", 539, 1357, 31, "#F5F5F0", 500, text, "center");
  return c;
}
