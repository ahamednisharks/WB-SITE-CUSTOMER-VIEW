import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, beforeEach, test } from "node:test";
import pg from "pg";
import type { AdminCategory, AdminItem } from "../src/admin/menu.js";
import { createApp } from "../src/app.js";
import { config } from "../src/config.js";
import { ensureDatabase, migrate, seed } from "../src/db/setup.js";

// Its own database, because test files run at the same time.
const testUrl = new URL(config.databaseUrl);
testUrl.pathname += "_admin_test";

const LOGIN = { username: "owner", password: "correct horse" };

let pool: pg.Pool;
let server: Server;
let base: string;
let uploadsDir: string;
let adminToken: string;

async function call(method: string, path: string, body?: unknown, token: string | null = adminToken) {
  const res = await fetch(`${base}/api/admin${path}`, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}
const menu = async () => (await call("GET", "/menu")).body.categories as AdminCategory[];
const site = async () => (await (await fetch(`${base}/api/site`)).json()) as { categories: AdminCategory[]; highlights: AdminItem[] };
const itemsIn = async (id: string) => (await menu()).find((category) => category.id === id)!.items;

const addressOf = (running: Server) => `http://localhost:${(running.address() as AddressInfo).port}`;

async function start(login: typeof LOGIN | null = LOGIN) {
  const running = createApp(pool, {
    verifyToken: null,
    frontendOrigin: "http://localhost:3000",
    admin: { origin: "http://localhost:4200", login, uploadsDir },
  }).listen(0);
  await new Promise((resolve) => running.once("listening", resolve));
  return running;
}

/** Runs `work` against a second server, for tests that would upset the shared one. */
async function withServer(login: typeof LOGIN | null, work: (url: string) => Promise<void>) {
  const running = await start(login);
  try {
    await work(addressOf(running));
  } finally {
    running.close();
    running.closeAllConnections();
  }
}
const signInAt = (url: string, body: unknown) =>
  fetch(`${url}/api/admin/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

before(async () => {
  await ensureDatabase(testUrl.toString());
  pool = new pg.Pool({ connectionString: testUrl.toString() });
  await migrate(pool);
  uploadsDir = await mkdtemp(path.join(tmpdir(), "wb-uploads-"));
  server = await start();
  base = addressOf(server);
  adminToken = (await call("POST", "/login", LOGIN, null)).body.token;
});

beforeEach(async () => {
  await pool.query("TRUNCATE offers, menu_items, categories");
  await seed(pool);
});

after(async () => {
  server?.close();
  server?.closeAllConnections();
  await pool?.end();
  if (uploadsDir) await rm(uploadsDir, { recursive: true });
});

test("every endpoint needs a signed-in admin", async () => {
  assert.deepEqual(await call("GET", "/me"), { status: 200, body: { username: "owner" } });
  const endpoints = [
    ["GET", "/me"],
    ["POST", "/logout"],
    ["GET", "/menu"],
    ["GET", "/orders"],
    ["PATCH", "/orders/1"],
    ["POST", "/items"],
    ["PATCH", "/items/tea"],
    ["POST", "/categories"],
    ["PATCH", "/categories/cakes"],
    ["PUT", "/categories/order"],
    ["PUT", "/categories/cakes/items/order"],
    ["POST", "/images"],
  ] as const;
  for (const [method, path] of endpoints) {
    const body = method === "GET" ? undefined : {};
    assert.equal((await call(method, path, body, null)).status, 401, `${method} ${path} signed out`);
    assert.equal((await call(method, path, body, "made-up")).status, 401, `${method} ${path} made-up token`);
  }
});

test("only the right username and password sign in", async () => {
  await withServer(LOGIN, async (url) => {
    const bad = [{ ...LOGIN, password: "wrong" }, { ...LOGIN, username: "admin" }, { username: "owner" }, { username: ["owner"], password: {} }, {}];
    for (const body of bad) {
      const res = await signInAt(url, body);
      assert.equal(res.status, 401, JSON.stringify(body));
      assert.deepEqual(await res.json(), { error: "Wrong username or password" });
    }
    assert.equal((await signInAt(url, LOGIN)).status, 200);
  });
});

test("ten wrong attempts lock sign-in, even with the right password", async () => {
  await withServer(LOGIN, async (url) => {
    for (let i = 0; i < 10; i++) assert.equal((await signInAt(url, { ...LOGIN, password: String(i) })).status, 401);
    assert.equal((await signInAt(url, LOGIN)).status, 429);
  });
});

test("signing out ends only that session", async () => {
  const { token } = (await call("POST", "/login", LOGIN, null)).body;
  assert.equal((await call("POST", "/logout", {}, token)).status, 200);
  assert.equal((await call("GET", "/me", undefined, token)).status, 401);
  assert.equal((await call("GET", "/me")).status, 200);
});

test("sessions expire, and the token itself is never stored", async () => {
  const { token } = (await call("POST", "/login", LOGIN, null)).body;
  const { rows } = await pool.query("SELECT token_hash FROM admin_sessions");
  assert.ok(!rows.some((row) => row.token_hash.toString("base64url") === token || row.token_hash.toString() === token));
  await pool.query("UPDATE admin_sessions SET expires_at = now() - interval '1 second'");
  assert.equal((await call("GET", "/me", undefined, token)).status, 401);
  adminToken = (await call("POST", "/login", LOGIN, null)).body.token;
});

test("a changed password signs everyone out, and no password means no sign-in", async () => {
  const me = (url: string) => fetch(`${url}/api/admin/me`, { headers: { Authorization: `Bearer ${adminToken}` } });
  await withServer(LOGIN, async (url) => assert.equal((await me(url)).status, 200));
  await withServer({ ...LOGIN, password: "new password" }, async (url) => assert.equal((await me(url)).status, 401));
  await withServer(null, async (url) => {
    assert.equal((await me(url)).status, 401);
    assert.equal((await signInAt(url, { username: "", password: "" })).status, 503);
  });
});

test("adds an item that shows on the website, with a free id", async () => {
  const input = { categoryId: "sweets", name: "  Rose Milk Cake ", price: 45.5, unit: "pc", isFavourite: true };
  const first = await call("POST", "/items", input);
  assert.equal(first.status, 201);
  assert.deepEqual(first.body, {
    id: "rose-milk-cake",
    categoryId: "sweets",
    name: "Rose Milk Cake",
    price: 45.5,
    unit: "pc",
    image: null,
    isAvailable: true,
    isFavourite: true,
  });
  assert.equal((await call("POST", "/items", input)).body.id, "rose-milk-cake-2");
  assert.equal((await call("POST", "/items", { categoryId: "sweets", name: "கேக்" })).body.id, "item");

  const live = await site();
  assert.ok(live.categories.find((c) => c.id === "sweets")!.items.some((i) => i.id === "rose-milk-cake"));
  assert.ok(live.highlights.some((i) => i.id === "rose-milk-cake"));
  assert.equal((await itemsIn("sweets")).at(-1)!.id, "item");
});

test("edits only the fields that are sent", async () => {
  const before = (await itemsIn("tea-coffee")).find((item) => item.id === "tea")!;
  const { status, body } = await call("PATCH", "/items/tea", { price: null });
  assert.equal(status, 200);
  assert.deepEqual(body, { ...before, price: null });
});

test("a hidden item leaves the website but stays in the panel", async () => {
  await call("PATCH", "/items/red-velvet", { isAvailable: false });
  assert.ok(!(await site()).categories[0]!.items.some((item) => item.id === "red-velvet"));
  assert.equal((await itemsIn("cakes")).find((item) => item.id === "red-velvet")!.isAvailable, false);
});

test("moving an item puts it last in its new category", async () => {
  await call("PATCH", "/items/red-velvet", { categoryId: "sweets" });
  assert.equal((await itemsIn("sweets")).at(-1)!.id, "red-velvet");
  assert.ok(!(await itemsIn("cakes")).some((item) => item.id === "red-velvet"));
});

test("refuses bad values and unknown ids without changing anything", async () => {
  const before = await menu();
  const bad = [
    { name: " " },
    { name: "x".repeat(81) },
    { price: -1 },
    { price: 1.234 },
    { price: "20" },
    { price: 100_001 },
    { categoryId: "nope" },
    { image: "https://evil.example/x.png" },
    { image: "/images/../secret" },
    { isAvailable: "yes" },
  ];
  for (const change of bad) {
    assert.equal((await call("PATCH", "/items/tea", change)).status, 400, JSON.stringify(change));
  }
  assert.equal((await call("PATCH", "/items/nope", { price: 1 })).status, 404);
  assert.equal((await call("PATCH", "/categories/nope", { title: "x" })).status, 404);
  assert.equal((await call("PATCH", "/categories/cakes", { icon: "pizza" })).status, 400);
  assert.equal((await call("POST", "/items", { name: "No category" })).status, 400);
  assert.equal((await call("POST", "/categories", { title: "No icon", description: "x" })).status, 400);
  assert.deepEqual(await menu(), before);
});

test("adds, edits and hides a category", async () => {
  const added = await call("POST", "/categories", { title: "Cool Drinks", description: "Chilled", icon: "cup" });
  assert.deepEqual(added, { status: 201, body: { id: "cool-drinks" } });
  await call("PATCH", "/categories/cool-drinks", { title: "Juices" });
  const last = (await menu()).at(-1)!;
  assert.deepEqual(last, { id: "cool-drinks", title: "Juices", description: "Chilled", icon: "cup", isActive: true, items: [] });
  await call("PATCH", "/categories/cool-drinks", { isActive: false });
  assert.ok(!(await site()).categories.some((category) => category.id === "cool-drinks"));
});

test("reorders items and categories, but not from an out-of-date list", async () => {
  const items = (await itemsIn("sweets")).map((item) => item.id).reverse();
  assert.equal((await call("PUT", "/categories/sweets/items/order", { ids: items })).status, 200);
  assert.deepEqual((await itemsIn("sweets")).map((item) => item.id), items);

  const categories = (await menu()).map((category) => category.id).reverse();
  assert.equal((await call("PUT", "/categories/order", { ids: categories })).status, 200);
  assert.deepEqual((await menu()).map((category) => category.id), categories);

  assert.equal((await call("PUT", "/categories/order", { ids: categories.slice(1) })).status, 409);
  assert.equal((await call("PUT", "/categories/order", { ids: [...categories.slice(1), categories[1]] })).status, 400);
});

test("two items added together get different ids and positions", async () => {
  const input = { categoryId: "sweets", name: "Jalebi" };
  const added = await Promise.all([call("POST", "/items", input), call("POST", "/items", input), call("POST", "/items", input)]);
  assert.deepEqual(added.map((r) => r.body.id).sort(), ["jalebi", "jalebi-2", "jalebi-3"]);
});

test("saves a real photo and refuses other files", async () => {
  const upload = (data: BodyInit, type = "image/png") =>
    fetch(`${base}/api/admin/images`, { method: "POST", headers: { Authorization: `Bearer ${adminToken}`, "Content-Type": type }, body: data });
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

  const saved = await upload(png);
  assert.equal(saved.status, 201);
  const { image } = (await saved.json()) as { image: string };
  assert.match(image, /^\/uploads\/[0-9a-f-]+\.png$/);
  assert.equal((await call("PATCH", "/items/tea", { image })).status, 200);
  const served = await fetch(base + image);
  assert.equal(served.headers.get("content-type"), "image/png");
  assert.deepEqual(Buffer.from(await served.arrayBuffer()), png);

  assert.equal((await upload("<svg onload=alert(1)>")).status, 400);
  assert.equal((await upload("hello", "text/plain")).status, 400);
  assert.equal((await upload(Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024)]))).status, 413);
  assert.equal((await readdir(uploadsDir)).length, 1);
});

test("the panel's origin may call the API from a browser", async () => {
  const res = await fetch(`${base}/api/admin/menu`, { method: "OPTIONS", headers: { Origin: "http://localhost:4200" } });
  assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:4200");
  assert.match(res.headers.get("access-control-allow-methods") ?? "", /PUT/);
});
