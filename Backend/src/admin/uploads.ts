import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { HttpError } from "../http-error.js";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Goes by the file's contents, because its name and declared type can be wrong. */
function imageExtension(data: Buffer): string | null {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") return "webp";
  if (data.toString("latin1", 4, 12) === "ftypavif") return "avif";
  return null;
}

/** Saves a photo under a new random name and returns the path to store in the database. */
export async function saveImage(uploadsDir: string, data: unknown): Promise<string> {
  const extension = Buffer.isBuffer(data) ? imageExtension(data) : null;
  if (!extension) throw new HttpError(400, "Upload a JPG, PNG, WebP or AVIF photo");
  const name = `${randomUUID()}.${extension}`;
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, name), data as Buffer, { flag: "wx" });
  return `/uploads/${name}`;
}
