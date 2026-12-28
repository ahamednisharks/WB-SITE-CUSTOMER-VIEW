import { ImageResponse } from "next/og";
import { business } from "@/content/site-content";
import { getLogoDataUri } from "@/lib/logo";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await getLogoDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "80px",
          background: "linear-gradient(135deg, #1e1108 0%, #3a1226 55%, #5a1a3a 100%)",
          color: "#fbf3e4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: "#f7c95c" }}>
            {business.locality}, {business.region}
          </div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, marginTop: 24, lineHeight: 1.05 }}>
            {business.name}
          </div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 28, color: "#fbf3e4cc", maxWidth: 560 }}>
            {business.positioning}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse (Satori) renders plain <img> */}
        <img src={logo} alt="" width={380} height={380} style={{ borderRadius: 190, objectFit: "cover" }} />
      </div>
    ),
    { ...size }
  );
}
