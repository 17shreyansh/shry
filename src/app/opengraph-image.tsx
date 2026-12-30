import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "SHRY: Websites, software and AI automation for growing businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = (await readFile(join(process.cwd(), "public/brand/shry-logo-dark.svg"))).toString("base64");
  const font = await readFile(join(process.cwd(), "src/fonts/bricolage-og.woff"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#08090B", backgroundImage: "radial-gradient(120% 70% at 50% 122%, #F7FFE0 0%, #BFEA5A 20%, #4A6118 46%, #08090B 76%)", color: "#fff", padding: 72, fontFamily: "Bricolage" }}>
        <img width={202} height={60} src={`data:image/svg+xml;base64,${logo}`} alt="" />
        <div style={{ display: "flex", fontSize: 88, lineHeight: 1, letterSpacing: -4, maxWidth: 860, marginBottom: 118 }}>We engineer the software businesses run on</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Bricolage", data: font, weight: 700 as const }] }
  );
}
