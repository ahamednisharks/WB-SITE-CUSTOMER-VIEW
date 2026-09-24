import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#2a1a10",
          borderRadius: 14,
          color: "#c98a3d",
          fontSize: 30,
          fontWeight: 700,
          fontFamily: "serif",
        }}
      >
        WB
      </div>
    ),
    { ...size }
  );
}
