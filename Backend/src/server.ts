import pg from "pg";
import { createApp } from "./app.js";
import { createTokenVerifier } from "./auth.js";
import { config } from "./config.js";
import { migrate } from "./db/setup.js";

const pool = new pg.Pool({ connectionString: config.databaseUrl });
// Without a listener, a dropped idle connection would crash the process.
pool.on("error", (error) => console.error("Database connection lost:", error.message));

// So an update that needs a new table works after a restart.
const applied = await migrate(pool);
if (applied.length) console.log(`Migrations applied: ${applied.join(", ")}`);

const { firebaseProjectId, frontendOrigin, admin } = config;
if (!firebaseProjectId) console.warn("FIREBASE_PROJECT_ID is not set, so sign-in is off.");
if (!admin.login) console.warn("ADMIN_USERNAME or ADMIN_PASSWORD is not set, so nobody can use the admin panel.");
const verifyToken = firebaseProjectId ? createTokenVerifier(firebaseProjectId) : null;

createApp(pool, { verifyToken, frontendOrigin, admin }).listen(config.port, (error) => {
  if (error) throw error;
  console.log(`API running at http://localhost:${config.port}`);
});
