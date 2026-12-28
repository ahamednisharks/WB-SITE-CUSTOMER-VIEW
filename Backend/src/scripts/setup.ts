import pg from "pg";
import { config } from "../config.js";
import { ensureDatabase, migrate, seed } from "../db/setup.js";

const created = await ensureDatabase(config.databaseUrl);
console.log(created ? "Database created." : "Database already exists.");

const pool = new pg.Pool({ connectionString: config.databaseUrl });
try {
  const applied = await migrate(pool);
  console.log(applied.length ? `Migrations applied: ${applied.join(", ")}` : "Tables are up to date.");
  console.log((await seed(pool)) ? "Starting menu loaded." : "Menu already has data, left unchanged.");
} finally {
  await pool.end();
}
