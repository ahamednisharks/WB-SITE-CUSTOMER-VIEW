import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const envFile = fileURLToPath(new URL("../.env", import.meta.url));
// Real environment variables win over the file.
if (existsSync(envFile)) process.loadEnvFile(envFile);

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill in your PostgreSQL password.");
}

const adminUsername = process.env.ADMIN_USERNAME?.trim();
const adminPassword = process.env.ADMIN_PASSWORD;

export const config = {
  databaseUrl,
  port: Number(process.env.PORT ?? 4000),
  /** Without it the menu still works, but nobody can sign in. */
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID?.trim() || null,
  frontendOrigin: process.env.FRONTEND_ORIGIN?.trim() || "http://localhost:3000",
  admin: {
    origin: process.env.ADMIN_ORIGIN?.trim() || "http://localhost:4200",
    /** null when either is missing: nobody can sign in to the admin panel. */
    login: adminUsername && adminPassword ? { username: adminUsername, password: adminPassword } : null,
    uploadsDir: fileURLToPath(new URL("../uploads/", import.meta.url)),
  },
};
