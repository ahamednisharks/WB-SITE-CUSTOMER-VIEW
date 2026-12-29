import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import pg from "pg";
import { createApp } from "../src/app.js";
import { config } from "../src/config.js";
import { ensureDatabase, migrate, seed } from "../src/db/setup.js";
import type { SiteData } from "../src/site.js";

// Runs in its own "<database>_test" database, so real data is never touched.
const testUrl = new URL(config.databaseUrl);
testUrl.pathname += "_test";

let pool: pg.Pool;
let server: Server;
let base: string;

const getSite = async () => (await (await fetch(`${base}/api/site`)).json()) as SiteData;

before(async () => {
  await ensureDatabase(testUrl.toString());
  pool = new pg.Pool({ connectionString: testUrl.toString() });
  await migrate(pool);
  server = createApp(pool, { verifyToken: null, frontendOrigin: "http://localhost:3000" }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

beforeEach(async () => {
  await pool.query("TRUNCATE offers, menu_items, categories");
  await seed(pool);
});

after(async () => {
  server?.close();
  await pool?.end();
});

test("returns the seeded menu in order, with numeric prices", async () => {
  const site = await getSite();
  assert.deepEqual(site.categories.map((c) => c.id), ["cakes", "sweets", "tea-coffee", "ice-cream", "shawarma"]);
  assert.deepEqual(site.categories.map((c) => c.items.length), [10, 7, 11, 0, 0]);
  assert.equal(site.categories[0]?.items[0]?.price, 650);
  assert.equal(site.categories[0]?.items.find((i) => i.id === "plain-cake")?.unit, "pc");
  assert.equal(site.highlights[0]?.id, "red-velvet");
  assert.equal(site.mainOffer?.price, 20);
  assert.equal(site.studentOffer?.price, 7);
});

test("a price change in the database shows up in the API", async () => {
  await pool.query("UPDATE menu_items SET price = 725.50 WHERE id = 'red-velvet'");
  const site = await getSite();
  assert.equal(site.highlights[0]?.price, 725.5);
});

test("hides unavailable items, inactive categories and inactive offers", async () => {
  await pool.query("UPDATE menu_items SET is_available = false WHERE id = 'red-velvet'");
  await pool.query("UPDATE categories SET is_active = false WHERE id = 'sweets'");
  await pool.query("UPDATE offers SET is_active = false");
  const site = await getSite();
  assert.ok(!site.categories.some((c) => c.id === "sweets"));
  assert.deepEqual(site.highlights.map((i) => i.id), ["white-forest", "karupatti-coffee", "badam-milk"]);
  assert.equal(site.mainOffer, null);
  assert.equal(site.studentOffer, null);
});

test("seeding again leaves edited data alone", async () => {
  await pool.query("UPDATE menu_items SET price = 1 WHERE id = 'tea'");
  assert.equal(await seed(pool), false);
  const { rows } = await pool.query("SELECT price FROM menu_items WHERE id = 'tea'");
  assert.equal(Number(rows[0].price), 1);
});

test("unknown routes return 404 as JSON", async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: "Not found" });
});
