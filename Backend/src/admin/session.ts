import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Request, RequestHandler } from "express";
import type pg from "pg";
import { HttpError } from "../http-error.js";

export type AdminLogin = { username: string; password: string };

const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

const sha256 = (text: string) => createHash("sha256").update(text).digest();
/** Takes the same time whether the first or the last character is wrong. */
const same = (a: unknown, b: string) => typeof a === "string" && timingSafeEqual(sha256(a), sha256(b));

/** Username and password sign-in for the admin panel. `login` is null when no password is set. */
export function createAdminSessions(pool: pg.Pool, login: AdminLogin | null) {
  // Keyed with the login, so changing the username or password signs everyone out.
  const hash = (token: string) => createHmac("sha256", JSON.stringify(login)).update(token).digest();
  const bearer = (req: Request) => /^Bearer (\S+)$/i.exec(req.get("Authorization") ?? "")?.[1];
  const failures = new Map<string, { count: number; until: number }>();

  /** Returns the token the panel sends with each request. */
  async function signIn(address: string, username: unknown, password: unknown): Promise<string> {
    if (!login) throw new HttpError(503, "The admin password is not set up");

    const now = Date.now();
    for (const [key, entry] of failures) if (entry.until <= now) failures.delete(key);
    const failed = failures.get(address) ?? { count: 0, until: now + FAILURE_WINDOW_MS };
    if (failed.count >= MAX_FAILURES) throw new HttpError(429, "Too many wrong attempts. Try again in 15 minutes.");

    const [nameOk, passwordOk] = [same(username, login.username), same(password, login.password)];
    if (!nameOk || !passwordOk) {
      failures.set(address, { ...failed, count: failed.count + 1 });
      throw new HttpError(401, "Wrong username or password");
    }
    failures.delete(address);

    const token = randomBytes(32).toString("base64url");
    await pool.query("DELETE FROM admin_sessions WHERE expires_at < now()");
    await pool.query("INSERT INTO admin_sessions (token_hash, expires_at) VALUES ($1, now() + interval '12 hours')", [hash(token)]);
    return token;
  }

  async function signOut(req: Request): Promise<void> {
    const token = bearer(req);
    if (token) await pool.query("DELETE FROM admin_sessions WHERE token_hash = $1", [hash(token)]);
  }

  const requireAdmin: RequestHandler = async (req, _res, next) => {
    const token = login && bearer(req);
    const found =
      token && (await pool.query("SELECT 1 FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()", [hash(token)])).rowCount;
    if (!found) throw new HttpError(401, "Please sign in");
    next();
  };

  return { signIn, signOut, requireAdmin };
}
