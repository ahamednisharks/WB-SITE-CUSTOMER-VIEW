import { ImageResponse } from "next/og";
import { business } from "@/content/site-content";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "80px",
          background: "linear-gradient(135deg, #2a1a10 0%, #1e1108 100%)",
          color: "#f4ecd8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: "#c98a3d" }}>
          {business.locality}, {business.region}
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, marginTop: 24, lineHeight: 1.05 }}>
          {business.name}
        </div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 28, color: "#f4ecd8cc", maxWidth: 820 }}>
          {business.positioning}
        </div>
      </div>
    ),
    { ...size }
  );
}
