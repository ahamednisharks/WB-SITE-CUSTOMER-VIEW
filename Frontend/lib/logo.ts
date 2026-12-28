import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { business } from "@/content/site-content";

/**
 * The logo as a data URI, for `ImageResponse` (favicon, social share image),
 * which can't reference a site-relative URL at build time.
 */
export async function getLogoDataUri() {
  const file = await readFile(join(process.cwd(), "public", business.logo));
  return `data:image/jpeg;base64,${file.toString("base64")}`;
}
