import { ImageResponse } from "next/og";

export const alt = "SHRY: Websites, software and AI automation for growing businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "edge";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: "#F2F4EF", color: "#10160F", padding: 72 }}>
        <div style={{ position: "absolute", right: 60, bottom: 84, width: 400, height: 400, borderRadius: 400, background: "#BFEA5A" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 800, letterSpacing: -2 }}>SHRY</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 104, fontWeight: 800, lineHeight: 0.95, letterSpacing: -5 }}>
            <span>We engineer</span><span>the software</span><span>businesses</span><span>run on</span>
          </div>
        </div>
      </div>
    ),
    size
  );
}
