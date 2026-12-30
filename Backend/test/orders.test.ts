import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import pg from "pg";
import { createApp } from "../src/app.js";
import { config } from "../src/config.js";
import { ensureDatabase, migrate } from "../src/db/setup.js";

// Its own database, because test files run at the same time.
const testUrl = new URL(config.databaseUrl);
testUrl.pathname += "_orders_test";

const LOGIN = { username: "owner", password: "correct horse" };
const HOME = { area: "Bazaar", address: "12 Main Road", landmark: "Near the clinic" };

let pool: pg.Pool;
let server: Server;
let base: string;
let adminToken: string;
let addressId: number;

async function call(method: string, path: string, token?: string, body?: unknown) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

let requests = 0;
const newRequest = () => `test-request-${String(++requests).padStart(8, "0")}`;
const order = (changes: object = {}) => ({ requestId: newRequest(), addressId, items: [{ id: "cake", quantity: 2 }], ...changes });
const place = (body: unknown, token = "asha") => call("POST", "/api/me/orders", token, body);
const list = async (query = "") => (await call("GET", `/api/admin/orders${query}`, adminToken)).body;

async function addCustomer(uid: string) {
  await call("POST", "/api/auth/login", uid);
  await call("PATCH", "/api/me", uid, { phone: "9876543210" });
  return (await call("POST", "/api/me/addresses", uid, HOME)).body.customer.addresses[0].id as number;
}

before(async () => {
  await ensureDatabase(testUrl.toString());
  pool = new pg.Pool({ connectionString: testUrl.toString() });
  await migrate(pool);
  server = createApp(pool, {
    // The token is simply the customer's id here; customers.test.ts covers real ones.
    verifyToken: async (token) => ({ uid: token, email: `${token}@example.com`, name: "Asha" }),
    frontendOrigin: "http://localhost:3000",
    admin: { origin: "http://localhost:4200", login: LOGIN, uploadsDir: "unused" },
  }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  adminToken = (await call("POST", "/api/admin/login", undefined, LOGIN)).body.token;
});

beforeEach(async () => {
  await pool.query("TRUNCATE orders, order_items, customers, menu_items, categories CASCADE");
  await pool.query("INSERT INTO categories (id, title, description, icon, sort_order) VALUES ('cakes', 'Cakes', 'Cakes', 'cake', 1)");
  await pool.query(`INSERT INTO menu_items (id, category_id, name, price, sort_order) VALUES
    ('cake', 'cakes', 'Red Velvet', 650.10, 1), ('tea', 'cakes', 'Tea', 0.20, 2), ('custom', 'cakes', 'Custom Cake', NULL, 3)`);
  addressId = await addCustomer("asha");
});

after(async () => {
  server?.close();
  server?.closeAllConnections();
  await pool?.end();
});

test("saves an order with the menu's prices and shows it to the admin", async () => {
  const items = [{ id: "tea", quantity: 3, price: 0 }, { id: "cake", quantity: 2 }, { id: "custom", quantity: 1 }];
  const { status, body } = await place(order({ items, total: 1 }));
  assert.equal(status, 200);
  const { id, createdAt, ...saved } = body.order;
  assert.ok(id > 0 && !Number.isNaN(Date.parse(createdAt)));
  assert.deepEqual(saved, {
    status: "new",
    name: "Asha",
    phone: "9876543210",
    ...HOME,
    total: 1300.8,
    items: [
      { name: "Tea", price: 0.2, quantity: 3 },
      { name: "Red Velvet", price: 650.1, quantity: 2 },
      { name: "Custom Cake", price: null, quantity: 1 },
    ],
  });
  assert.deepEqual(await list(), { orders: [body.order], hasMore: false });
});

test("a retry gives the same order, even at the same moment", async () => {
  const body = order();
  const results = await Promise.all([place(body), place(body), place(body)]);
  assert.equal(new Set(results.map((result) => result.body.order.id)).size, 1);
  assert.equal((await list()).orders.length, 1);
  await place(order());
  assert.equal((await list()).orders.length, 2);
});

test("later changes to the menu and the customer leave an order alone", async () => {
  const saved = (await place(order())).body.order;
  await pool.query("UPDATE menu_items SET name = 'New', price = 1");
  await call("PATCH", "/api/me", "asha", { name: "Other", phone: "6123456789" });
  await call("DELETE", `/api/me/addresses/${addressId}`, "asha");
  assert.deepEqual((await list()).orders, [saved]);
});

test("refuses hidden and unknown items, and saves nothing", async () => {
  await pool.query("UPDATE menu_items SET is_available = false WHERE id = 'tea'");
  const hidden = await place(order({ items: [{ id: "cake", quantity: 1 }, { id: "tea", quantity: 1 }] }));
  assert.equal(hidden.status, 409);
  assert.match(hidden.body.error, /^Tea is not available/);
  assert.equal((await place(order({ items: [{ id: "nope", quantity: 1 }] }))).status, 409);
  await pool.query("UPDATE categories SET is_active = false");
  assert.equal((await place(order())).status, 409);
  assert.deepEqual((await list()).orders, []);
});

test("refuses bad requests, other people's addresses and missing details", async () => {
  const bad = [
    {},
    order({ requestId: "short" }),
    order({ addressId: "1" }),
    order({ items: [] }),
    order({ items: [null] }),
    ...[0, -1, 1.5, 100, "2"].map((quantity) => order({ items: [{ id: "cake", quantity }] })),
    order({ items: [{ id: "cake", quantity: 1 }, { id: "cake", quantity: 1 }] }),
  ];
  for (const body of bad) assert.equal((await place(body)).status, 400, JSON.stringify(body));

  await addCustomer("ravi");
  assert.equal((await place(order(), "ravi")).status, 409);
  await call("PATCH", "/api/me", "asha", { phone: null });
  assert.equal((await place(order())).status, 409);
  assert.equal((await place(order(), "nobody")).status, 404);
  assert.equal((await call("POST", "/api/me/orders", undefined, order())).status, 401);
  assert.deepEqual((await list()).orders, []);
});

test("the admin confirms or rejects an order, and a rejected one stays rejected", async () => {
  const placed = (await place(order())).body.order;
  const other = (await place(order())).body.order;
  const decide = (id: unknown, status: unknown, token = adminToken) => call("PATCH", `/api/admin/orders/${id}`, token, { status });

  assert.deepEqual(await decide(placed.id, "confirmed"), { status: 200, body: { order: { ...placed, status: "confirmed" } } });
  assert.equal((await decide(placed.id, "confirmed")).status, 200);
  assert.equal((await decide(placed.id, "rejected")).body.order.status, "rejected");
  assert.equal((await decide(placed.id, "confirmed")).status, 409);
  assert.deepEqual((await list()).orders, [other, { ...placed, status: "rejected" }]);

  for (const status of ["new", "done", null, undefined]) assert.equal((await decide(other.id, status)).status, 400, String(status));
  for (const id of ["999999999", "99999999999", "abc"]) assert.equal((await decide(id, "confirmed")).status, 404, id);
  assert.equal((await decide(other.id, "confirmed", "asha")).status, 401);
});

test("customers see their own orders and the shop's answer, never someone else's", async () => {
  const mine = async (uid: string, query = "") => (await call("GET", `/api/me/orders${query}`, uid)).body;
  const first = (await place(order())).body.order;
  const second = (await place(order())).body.order;
  const ravis = (await place(order({ addressId: await addCustomer("ravi") }), "ravi")).body.order;
  await call("PATCH", `/api/admin/orders/${first.id}`, adminToken, { status: "confirmed" });

  assert.deepEqual(await mine("asha"), { orders: [second, { ...first, status: "confirmed" }], hasMore: false });
  assert.deepEqual((await mine("asha", `?before=${second.id}`)).orders.map((o: { id: number }) => o.id), [first.id]);
  assert.deepEqual((await mine("ravi")).orders, [ravis]);
  assert.deepEqual(await mine("nobody"), { orders: [], hasMore: false });
  assert.equal((await call("GET", "/api/me/orders")).status, 401);
});

test("lists the newest first, a page at a time", async () => {
  await pool.query(`INSERT INTO orders (request_id, name, phone, area, address, landmark, total)
    SELECT 'r' || n, 'Asha', '9876543210', 'a', 'b', 'c', n FROM generate_series(1, 51) n`);
  const first = await list();
  assert.equal(first.orders.length, 50);
  assert.equal(first.hasMore, true);
  assert.equal(first.orders[0].total, 51);
  const second = await list(`?before=${first.orders[49].id}`);
  assert.deepEqual([second.orders.map((o: { total: number }) => o.total), second.hasMore], [[1], false]);
  assert.equal((await call("GET", "/api/admin/orders?before=abc", adminToken)).status, 400);
});
