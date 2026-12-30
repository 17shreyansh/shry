import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "SHRY: Websites, software and AI automation for growing businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(join(process.cwd(), "src/fonts/funnel-og.woff"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#04060A", backgroundImage: "radial-gradient(120% 70% at 50% 122%, #DCFF9A 0%, #4FC7DD 18%, #2F63FF 38%, #141A7A 58%, #04060A 82%)", color: "#fff", padding: 72, fontFamily: "Funnel" }}>
        <div style={{ display: "flex", fontSize: 38, letterSpacing: -2 }}>SHRY</div>
        <div style={{ display: "flex", fontSize: 92, lineHeight: 1, letterSpacing: -4, maxWidth: 900, marginBottom: 150 }}>We engineer the software businesses run on.</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Funnel", data: font, weight: 400 as const }] }
  );
}
