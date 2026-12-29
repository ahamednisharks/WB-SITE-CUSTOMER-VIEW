import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const MIGRATIONS = new URL("../../migrations/", import.meta.url);
const SEED = new URL("../../seed/site.json", import.meta.url);

type SeedCategory = {
  id: string;
  title: string;
  description: string;
  icon: string;
  badge: { image: string; label: string } | null;
  items: { id: string; name: string; price: number | null; unit: string | null; image: string | null }[];
};

type Seed = {
  categories: SeedCategory[];
  highlights: string[];
  mainOffer: {
    item: string;
    price: number;
    badge: string;
    schedule: string;
    scheduleShort: string;
    days: string[];
    condition: string;
    ctaLabel: string;
    categoryId: string;
  };
  studentOffer: { item: string; price: number; audience: string };
};

/** Creates the database named in the URL if the server doesn't have it yet. */
export async function ensureDatabase(databaseUrl: string): Promise<boolean> {
  const url = new URL(databaseUrl);
  const name = decodeURIComponent(url.pathname.slice(1));
  url.pathname = "/postgres";
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  try {
    const { rowCount } = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
    if (rowCount) return false;
    await client.query(`CREATE DATABASE ${client.escapeIdentifier(name)}`);
    return true;
  } finally {
    await client.end();
  }
}

export async function inTransaction<T>(pool: pg.Pool, work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** Runs each new .sql file in migrations/ once, in name order. */
export async function migrate(pool: pg.Pool): Promise<string[]> {
  await pool.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
  const { rows } = await pool.query<{ name: string }>("SELECT name FROM schema_migrations");
  const done = new Set(rows.map((row) => row.name));
  const pending = (await readdir(MIGRATIONS)).filter((name) => name.endsWith(".sql") && !done.has(name)).sort();

  for (const name of pending) {
    const sql = await readFile(new URL(name, MIGRATIONS), "utf8");
    await inTransaction(pool, async (client) => {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
    });
  }
  return pending;
}

/** Loads the starting menu into an empty database. Never touches existing data. */
export async function seed(pool: pg.Pool): Promise<boolean> {
  const data = JSON.parse(await readFile(SEED, "utf8")) as Seed;

  return inTransaction(pool, async (client) => {
    const existing = await client.query("SELECT 1 FROM categories LIMIT 1");
    if (existing.rowCount) return false;

    for (const [index, category] of data.categories.entries()) {
      await client.query(
        `INSERT INTO categories (id, title, description, icon, badge_image, badge_label, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [category.id, category.title, category.description, category.icon, category.badge?.image, category.badge?.label, index + 1],
      );
      for (const [itemIndex, item] of category.items.entries()) {
        const highlight = data.highlights.indexOf(item.id);
        await client.query(
          `INSERT INTO menu_items (id, category_id, name, price, unit, image, sort_order, highlight_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [item.id, category.id, item.name, item.price, item.unit, item.image, itemIndex + 1, highlight === -1 ? null : highlight + 1],
        );
      }
    }

    const { mainOffer: main, studentOffer: student } = data;
    await client.query(
      `INSERT INTO offers (kind, item, price, badge, schedule, schedule_short, days, condition, cta_label, category_id)
       VALUES ('main', $1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [main.item, main.price, main.badge, main.schedule, main.scheduleShort, main.days, main.condition, main.ctaLabel, main.categoryId],
    );
    await client.query("INSERT INTO offers (kind, item, price, audience) VALUES ('student', $1, $2, $3)", [
      student.item,
      student.price,
      student.audience,
    ]);
    return true;
  });
}
