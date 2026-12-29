import type pg from "pg";
import type { Identity } from "./auth.js";
import { inTransaction } from "./db/setup.js";
import { HttpError } from "./http-error.js";
import { text } from "./input.js";

export type AddressInput = { area: string; address: string; landmark: string };
export type Address = AddressInput & { id: number; isDefault: boolean };

export type Customer = {
  name: string | null;
  email: string;
  phone: string | null;
  phoneVerified: boolean;
  /** The default one first. */
  addresses: Address[];
};

export type ProfileInput = { name?: string; phone?: string | null };

type CustomerRow = { name: string | null; email: string; phone: string | null; phone_verified: boolean; addresses: Address[] };

const MAX_ADDRESSES = 10;

const COLUMNS = `name, email, phone, phone_verified, (
  SELECT COALESCE(json_agg(json_build_object(
    'id', a.id, 'area', a.area, 'address', a.address, 'landmark', a.landmark, 'isDefault', a.is_default
  ) ORDER BY a.is_default DESC, a.id), '[]')
  FROM customer_addresses a WHERE a.customer_id = customers.id
) AS addresses`;

const toCustomer = (row: CustomerRow): Customer => ({
  name: row.name,
  email: row.email,
  phone: row.phone,
  phoneVerified: row.phone_verified,
  addresses: row.addresses,
});

// ---- Reading what the website sends ----

/** Text on one line, so it can't break up the order message it ends up in. */
const line = (value: unknown, label: string, max: number) =>
  text(typeof value === "string" ? value.replace(/[\s\p{Cc}]+/gu, " ") : value, label, max);

/** A 10-digit Indian mobile number, without +91 or spaces. */
const isMobileNumber = (value: unknown): value is string => typeof value === "string" && /^[6-9][0-9]{9}$/.test(value);

/** Checks only the fields that were sent. */
export function readProfile(body: unknown): ProfileInput {
  const { name, phone } = (body ?? {}) as Record<string, unknown>;
  if (name === undefined && phone === undefined) throw new HttpError(400, "Nothing to save");
  if (phone !== undefined && phone !== null && !isMobileNumber(phone)) {
    throw new HttpError(400, "Enter a 10-digit mobile number");
  }
  return { ...(name !== undefined && { name: line(name, "Name", 80) }), ...(phone !== undefined && { phone }) };
}

export function readAddress(body: unknown): AddressInput {
  const { area, address, landmark } = (body ?? {}) as Record<string, unknown>;
  return {
    area: line(area, "Area", 80),
    address: line(address, "Address", 300),
    landmark: line(landmark, "Landmark", 120),
  };
}

// ---- The customer ----

/** Creates the customer on their first sign-in, and refreshes their email on later ones. */
export async function signIn(pool: pg.Pool, { uid, email, name }: Identity): Promise<{ customer: Customer; isNew: boolean }> {
  const { rows } = await pool.query<CustomerRow & { is_new: boolean }>(
    // The saved name wins over Google's, because the customer can change it here.
    // xmax is 0 only on a row this statement inserted rather than updated.
    `INSERT INTO customers (firebase_uid, email, name) VALUES ($1, $2, $3)
     ON CONFLICT (firebase_uid) DO UPDATE
       SET email = EXCLUDED.email, name = COALESCE(customers.name, EXCLUDED.name), last_login_at = now()
     RETURNING ${COLUMNS}, (xmax = 0) AS is_new`,
    [uid, email, name],
  );
  const row = rows[0]!;
  return { customer: toCustomer(row), isNew: row.is_new };
}

export async function getCustomer(db: pg.Pool | pg.PoolClient, uid: string): Promise<Customer | null> {
  const { rows } = await db.query<CustomerRow>(`SELECT ${COLUMNS} FROM customers WHERE firebase_uid = $1`, [uid]);
  return rows[0] ? toCustomer(rows[0]) : null;
}

/** Saves the fields given. A phone is always saved as unverified, and null removes it. */
export async function updateProfile(pool: pg.Pool, uid: string, { name, phone }: ProfileInput): Promise<Customer | null> {
  const { rows } = await pool.query<CustomerRow>(
    `UPDATE customers SET
       name = COALESCE($2, name),
       phone = CASE WHEN $3 THEN $4 ELSE phone END,
       phone_verified = phone_verified AND NOT $3
     WHERE firebase_uid = $1 RETURNING ${COLUMNS}`,
    [uid, name ?? null, phone !== undefined, phone ?? null],
  );
  return rows[0] ? toCustomer(rows[0]) : null;
}

// ---- Their delivery addresses ----

/**
 * Changes one customer's addresses. Locking the customer makes simultaneous changes take
 * turns, so there is always exactly one default while any address is saved.
 */
function changeAddresses(
  pool: pg.Pool,
  uid: string,
  change: (client: pg.PoolClient, customerId: number) => Promise<void>,
): Promise<Customer | null> {
  return inTransaction(pool, async (client) => {
    const { rows } = await client.query<{ id: number }>("SELECT id FROM customers WHERE firebase_uid = $1 FOR UPDATE", [uid]);
    if (!rows[0]) return null;
    await change(client, rows[0].id);
    return getCustomer(client, uid);
  });
}

const noSuchAddress = () => new HttpError(404, "That address is no longer saved");

/** The first address saved becomes the default. */
export const addAddress = (pool: pg.Pool, uid: string, { area, address, landmark }: AddressInput) =>
  changeAddresses(pool, uid, async (client, customerId) => {
    const { rows } = await client.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM customer_addresses WHERE customer_id = $1",
      [customerId],
    );
    const { count } = rows[0]!;
    if (count >= MAX_ADDRESSES) throw new HttpError(409, `You can save up to ${MAX_ADDRESSES} addresses`);
    await client.query(
      "INSERT INTO customer_addresses (customer_id, area, address, landmark, is_default) VALUES ($1, $2, $3, $4, $5)",
      [customerId, area, address, landmark, count === 0],
    );
  });

export const updateAddress = (pool: pg.Pool, uid: string, id: number, { area, address, landmark }: AddressInput) =>
  changeAddresses(pool, uid, async (client, customerId) => {
    const { rowCount } = await client.query(
      "UPDATE customer_addresses SET area = $3, address = $4, landmark = $5 WHERE id = $1 AND customer_id = $2",
      [id, customerId, area, address, landmark],
    );
    if (!rowCount) throw noSuchAddress();
  });

export const setDefaultAddress = (pool: pg.Pool, uid: string, id: number) =>
  changeAddresses(pool, uid, async (client, customerId) => {
    // Cleared first: the database never allows two defaults, even for a moment.
    await client.query("UPDATE customer_addresses SET is_default = false WHERE customer_id = $1 AND is_default", [customerId]);
    const { rowCount } = await client.query("UPDATE customer_addresses SET is_default = true WHERE id = $1 AND customer_id = $2", [
      id,
      customerId,
    ]);
    if (!rowCount) throw noSuchAddress();
  });

/** Removing the default makes the oldest remaining address the default. */
export const deleteAddress = (pool: pg.Pool, uid: string, id: number) =>
  changeAddresses(pool, uid, async (client, customerId) => {
    const { rows } = await client.query<{ is_default: boolean }>(
      "DELETE FROM customer_addresses WHERE id = $1 AND customer_id = $2 RETURNING is_default",
      [id, customerId],
    );
    if (!rows[0]) throw noSuchAddress();
    if (rows[0].is_default) {
      await client.query(
        "UPDATE customer_addresses SET is_default = true WHERE id = (SELECT min(id) FROM customer_addresses WHERE customer_id = $1)",
        [customerId],
      );
    }
  });
