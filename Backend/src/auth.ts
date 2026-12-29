import type { RequestHandler } from "express";
import { createRemoteJWKSet, errors, jwtVerify, type JWTVerifyGetKey } from "jose";

export type Identity = { uid: string; email: string; name: string | null };

/** Resolves to null when the token is not a valid Google sign-in for this project. */
export type VerifyToken = (token: string) => Promise<Identity | null>;

// Google's public signing keys. They are public, so no service account is needed.
const FIREBASE_KEYS = new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");

/** jose errors that mean the token is bad, as opposed to the keys being unreachable. */
const BAD_TOKEN = [
  errors.JWTExpired,
  errors.JWTClaimValidationFailed,
  errors.JWTInvalid,
  errors.JWSInvalid,
  errors.JWSSignatureVerificationFailed,
  errors.JOSEAlgNotAllowed,
  errors.JOSENotSupported,
  errors.JWKSNoMatchingKey,
];

export function createTokenVerifier(
  projectId: string,
  keys: JWTVerifyGetKey = createRemoteJWKSet(FIREBASE_KEYS),
): VerifyToken {
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, keys, {
        algorithms: ["RS256"],
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
        requiredClaims: ["sub", "iat", "exp"],
        clockTolerance: 5,
      });
      const { sub, email, name } = payload;
      const { sign_in_provider: provider } = (payload.firebase ?? {}) as { sign_in_provider?: unknown };
      if (!sub || typeof email !== "string" || provider !== "google.com") return null;
      return { uid: sub, email, name: typeof name === "string" && name ? name : null };
    } catch (error) {
      if (BAD_TOKEN.some((type) => error instanceof type)) return null;
      throw error;
    }
  };
}

/** Puts the signed-in person in `res.locals.identity`, or answers 401. */
export function requireSignIn(verifyToken: VerifyToken | null): RequestHandler {
  return async (req, res, next) => {
    if (!verifyToken) {
      res.status(503).json({ error: "Sign-in is not set up" });
      return;
    }
    const token = /^Bearer (\S+)$/i.exec(req.get("Authorization") ?? "")?.[1];
    const identity = token ? await verifyToken(token) : null;
    if (!identity) {
      res.status(401).json({ error: "Please sign in" });
      return;
    }
    res.locals.identity = identity;
    next();
  };
}
