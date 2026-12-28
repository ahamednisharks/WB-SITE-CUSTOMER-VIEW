import pg from "pg";
import { createApp } from "./app.js";
import { config } from "./config.js";

const pool = new pg.Pool({ connectionString: config.databaseUrl });
// Without a listener, a dropped idle connection would crash the process.
pool.on("error", (error) => console.error("Database connection lost:", error.message));

createApp(pool).listen(config.port, (error) => {
  if (error) throw error;
  console.log(`API running at http://localhost:${config.port}`);
});
