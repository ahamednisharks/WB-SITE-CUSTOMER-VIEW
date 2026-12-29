import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import pg from "pg";
import { createApp, type AppOptions } from "../src/app.js";
import { createTokenVerifier } from "../src/auth.js";
import { config } from "../src/config.js";
import { ensureDatabase, migrate } from "../src/db/setup.js";

// Its own database, because test files run at the same time.
const testUrl = new URL(config.databaseUrl);
testUrl.pathname += "_customers_test";

const PROJECT = "test-project";
const ORIGIN = "http://localhost:3000";

// Stands in for Google: tokens are signed with our own key, and checked against it.
const google = await generateKeyPair("RS256");
const stranger = await generateKeyPair("RS256");
const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(google.publicKey)), kid: "k1", alg: "RS256" }] });

type TokenOptions = { claims?: Record<string, unknown>; key?: CryptoKey; expires?: number; project?: string; kid?: string };

function makeToken(uid: string, { claims, key = google.privateKey, expires = 3600, project = PROJECT, kid = "k1" }: TokenOptions = {}) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ email: `${uid}@gmail.com`, name: "Asha", firebase: { sign_in_provider: "google.com" }, ...claims })
    .setProtectedHeader({ alg: "RS256", kid })
    .setSubject(uid)
    .setIssuer(`https://securetoken.google.com/${project}`)
    .setAudience(project)
    .setIssuedAt(now - 60)
    .setExpirationTime(now + expires)
    .sign(key);
}

let pool: pg.Pool;
const servers: Server[] = [];
let base: string;

async function start(options: AppOptions) {
  const server = createApp(pool, options).listen(0);
  servers.push(server);
  await new Promise((resolve) => server.once("listening", resolve));
  return `http://localhost:${(server.address() as AddressInfo).port}`;
}

async function call(method: string, path: string, token?: string, body?: unknown) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), "Content-Type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

before(async () => {
  await ensureDatabase(testUrl.toString());
  pool = new pg.Pool({ connectionString: testUrl.toString() });
  await migrate(pool);
  base = await start({ verifyToken: createTokenVerifier(PROJECT, keys), frontendOrigin: ORIGIN });
});

beforeEach(async () => {
  await pool.query("TRUNCATE customers CASCADE");
});

after(async () => {
  for (const server of servers) {
    server.close();
    server.closeAllConnections();
  }
  await pool?.end();
});

test("first sign-in creates the customer, later ones refresh the email and keep the rest", async () => {
  const first = await call("POST", "/api/auth/login", await makeToken("asha"));
  assert.deepEqual(first, {
    status: 200,
    body: { customer: { name: "Asha", email: "asha@gmail.com", phone: null, phoneVerified: false, addresses: [] }, isNew: true },
  });

  await call("PATCH", "/api/me", await makeToken("asha"), { phone: "9876543210" });
  const again = await call("POST", "/api/auth/login", await makeToken("asha", { claims: { name: "Asha K", email: "new@gmail.com" } }));
  assert.deepEqual(again.body, {
    customer: { name: "Asha", email: "new@gmail.com", phone: "9876543210", phoneVerified: false, addresses: [] },
    isNew: false,
  });
  assert.equal((await pool.query("SELECT 1 FROM customers")).rowCount, 1);
});

test("rejects missing, malformed, expired, forged and wrong-project tokens", async () => {
  const bad = {
    missing: undefined,
    malformed: "nonsense",
    expired: await makeToken("asha", { expires: -30 }),
    forged: await makeToken("asha", { key: stranger.privateKey }),
    "unknown key": await makeToken("asha", { kid: "other" }),
    "wrong project": await makeToken("asha", { project: "someone-else" }),
    "phone login": await makeToken("asha", { claims: { firebase: { sign_in_provider: "phone" } } }),
    "no email": await makeToken("asha", { claims: { email: undefined } }),
  };
  for (const [reason, token] of Object.entries(bad)) {
    assert.equal((await call("POST", "/api/auth/login", token)).status, 401, reason);
  }
  assert.equal((await call("GET", "/api/me")).status, 401);
  assert.equal((await call("PATCH", "/api/me", undefined, { phone: null })).status, 401);
  assert.equal((await pool.query("SELECT 1 FROM customers")).rowCount, 0);
});

test("unreachable Google keys are a server error, not a sign-out", async (t) => {
  t.mock.method(console, "error", () => {});
  const failing = createTokenVerifier(PROJECT, async () => {
    throw new TypeError("fetch failed");
  });
  const url = await start({ verifyToken: failing, frontendOrigin: ORIGIN });
  const res = await fetch(`${url}/api/me`, { headers: { Authorization: `Bearer ${await makeToken("asha")}` } });
  assert.equal(res.status, 500);
});

test("saves, replaces and removes an unverified phone", async () => {
  const token = await makeToken("asha");
  await call("POST", "/api/auth/login", token);
  for (const phone of ["9876543210", "6123456789", null]) {
    const { status, body } = await call("PATCH", "/api/me", token, { phone, phoneVerified: true });
    assert.equal(status, 200);
    assert.equal(body.customer.phone, phone);
    assert.equal(body.customer.phoneVerified, false);
  }
});

test("rejects invalid phones and bodies without changing the saved number", async () => {
  const token = await makeToken("asha");
  await call("POST", "/api/auth/login", token);
  await call("PATCH", "/api/me", token, { phone: "9876543210" });
  for (const phone of ["", "98765", "98765432101", "1234567890", "+919876543210", "9876543210\n", 9876543210]) {
    assert.equal((await call("PATCH", "/api/me", token, { phone })).status, 400, JSON.stringify(phone));
  }
  assert.equal((await call("PATCH", "/api/me", token, {})).status, 400);
  assert.equal((await call("PATCH", "/api/me", token, "{broken")).status, 400);
  assert.equal((await call("GET", "/api/me", token)).body.customer.phone, "9876543210");
});

test("a customer can change their name, and signing in again keeps it", async () => {
  const token = await makeToken("asha");
  await call("POST", "/api/auth/login", token);
  await call("PATCH", "/api/me", token, { phone: "9876543210" });
  const { body } = await call("PATCH", "/api/me", token, { name: "  Asha \n Begum " });
  assert.equal(body.customer.name, "Asha Begum");
  assert.equal(body.customer.phone, "9876543210");
  assert.equal((await call("POST", "/api/auth/login", token)).body.customer.name, "Asha Begum");
  for (const name of ["", "   ", null, 5, "x".repeat(81)]) {
    assert.equal((await call("PATCH", "/api/me", token, { name })).status, 400, JSON.stringify(name));
  }
});

type SavedAddress = { id: number; isDefault: boolean };
const HOME = { area: "Bazaar", address: "12 Main Road", landmark: "Near the clinic" };
const WORK = { area: "Pettai", address: "4 School Street", landmark: "Opposite the school" };

test("keeps exactly one default address while adding, choosing, editing and removing", async () => {
  const token = await makeToken("asha");
  await call("POST", "/api/auth/login", token);

  await call("POST", "/api/me/addresses", token, HOME);
  let { addresses } = (await call("POST", "/api/me/addresses", token, WORK)).body.customer;
  const [home, work] = addresses;
  assert.deepEqual(addresses, [{ ...HOME, id: home.id, isDefault: true }, { ...WORK, id: work.id, isDefault: false }]);

  ({ addresses } = (await call("PUT", `/api/me/addresses/${work.id}/default`, token)).body.customer);
  assert.deepEqual(addresses.map((a: SavedAddress) => [a.id, a.isDefault]), [[work.id, true], [home.id, false]]);

  ({ addresses } = (await call("PUT", `/api/me/addresses/${work.id}`, token, { ...WORK, area: "Melur" })).body.customer);
  assert.deepEqual(addresses[0], { ...WORK, area: "Melur", id: work.id, isDefault: true });

  ({ addresses } = (await call("DELETE", `/api/me/addresses/${work.id}`, token)).body.customer);
  assert.deepEqual(addresses, [{ ...HOME, id: home.id, isDefault: true }]);
  assert.deepEqual((await call("DELETE", `/api/me/addresses/${home.id}`, token)).body.customer.addresses, []);
});

test("addresses saved at the same time still leave one default, and stop at the limit", async () => {
  const token = await makeToken("asha");
  await call("POST", "/api/auth/login", token);
  const results = await Promise.all(Array.from({ length: 12 }, () => call("POST", "/api/me/addresses", token, HOME)));
  assert.equal(results.filter(({ status }) => status === 409).length, 2);
  const { addresses } = (await call("GET", "/api/me", token)).body.customer;
  assert.equal(addresses.length, 10);
  assert.equal(addresses.filter((a: SavedAddress) => a.isDefault).length, 1);
});

test("rejects incomplete addresses and unknown ids", async () => {
  const token = await makeToken("asha");
  await call("POST", "/api/auth/login", token);
  for (const field of ["area", "address", "landmark"]) {
    assert.equal((await call("POST", "/api/me/addresses", token, { ...HOME, [field]: " " })).status, 400, field);
  }
  assert.equal((await call("POST", "/api/me/addresses", token)).status, 400);
  for (const id of ["999999999", "99999999999", "abc"]) {
    assert.equal((await call("DELETE", `/api/me/addresses/${id}`, token)).status, 404, id);
  }
  assert.equal((await call("POST", "/api/me/addresses", undefined, HOME)).status, 401);
});

test("a customer cannot touch someone else's address, or lose their own default trying", async () => {
  const [asha, ravi] = [await makeToken("asha"), await makeToken("ravi")];
  for (const token of [asha, ravi]) await call("POST", "/api/auth/login", token);
  const { id } = (await call("POST", "/api/me/addresses", asha, HOME)).body.customer.addresses[0];
  await call("POST", "/api/me/addresses", ravi, WORK);

  assert.equal((await call("PUT", `/api/me/addresses/${id}`, ravi, WORK)).status, 404);
  assert.equal((await call("PUT", `/api/me/addresses/${id}/default`, ravi)).status, 404);
  assert.equal((await call("DELETE", `/api/me/addresses/${id}`, ravi)).status, 404);
  assert.deepEqual((await call("GET", "/api/me", asha)).body.customer.addresses, [{ ...HOME, id, isDefault: true }]);
  assert.equal((await call("GET", "/api/me", ravi)).body.customer.addresses[0].isDefault, true);
});

test("two customers can share a phone, and each sees only their own account", async () => {
  const [asha, ravi] = [await makeToken("asha"), await makeToken("ravi", { claims: { name: "Ravi" } })];
  for (const token of [asha, ravi]) {
    await call("POST", "/api/auth/login", token);
    await call("PATCH", "/api/me", token, { phone: "9876543210" });
  }
  assert.equal((await call("GET", "/api/me", asha)).body.customer.email, "asha@gmail.com");
  assert.equal((await call("GET", "/api/me", ravi)).body.customer.email, "ravi@gmail.com");
});

test("a valid token with no account yet gets 404", async () => {
  assert.equal((await call("GET", "/api/me", await makeToken("asha"))).status, 404);
  assert.equal((await call("PATCH", "/api/me", await makeToken("asha"), { phone: null })).status, 404);
});

test("only the website's origin may call the API from a browser", async () => {
  const preflight = (origin: string) =>
    fetch(`${base}/api/me`, { method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "PATCH" } });
  const allowed = await preflight(ORIGIN);
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get("access-control-allow-origin"), ORIGIN);
  assert.match(allowed.headers.get("access-control-allow-headers") ?? "", /Authorization/);
  assert.equal((await preflight("https://evil.example")).headers.get("access-control-allow-origin"), null);
});

test("without a Firebase project, sign-in answers 503 and the menu still works", async () => {
  const url = await start({ verifyToken: null, frontendOrigin: ORIGIN });
  assert.equal((await fetch(`${url}/api/auth/login`, { method: "POST" })).status, 503);
  assert.equal((await fetch(`${url}/api/site`)).status, 200);
});
