import { HttpError } from "./http-error.js";

/** Reads a required text field from a request body. */
export function text(value: unknown, label: string, max: number): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) throw new HttpError(400, `${label} is required`);
  if (trimmed.length > max) throw new HttpError(400, `${label} can be at most ${max} characters`);
  return trimmed;
}
