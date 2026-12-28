import { ImageResponse } from "next/og";
import { getLogoDataUri } from "@/lib/logo";

export const dynamic = "force-static";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const logo = await getLogoDataUri();

  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element -- ImageResponse (Satori) renders plain <img>
      <img src={logo} alt="" width={64} height={64} style={{ width: "100%", height: "100%", borderRadius: 32, objectFit: "cover" }} />
    ),
    { ...size }
  );
}
