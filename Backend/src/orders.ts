import type pg from "pg";
import { inTransaction } from "./db/setup.js";
import { HttpError } from "./http-error.js";

export type OrderInput = {
  /** The same for every retry of one order, so it is only saved once. */
  requestId: string;
  addressId: number;
  items: { id: string; quantity: number }[];
};

export type OrderStatus = "new" | "confirmed" | "rejected";

export type Order = {
  id: number;
  status: OrderStatus;
  createdAt: string;
  name: string;
  phone: string;
  area: string;
  address: string;
  landmark: string;
  /** Leaves out items without a price. */
  total: number;
  /** `price` is for one; null means "ask for price". */
  items: { name: string; price: number | null; quantity: number }[];
};

type OrderRow = Omit<Order, "createdAt" | "total"> & { created_at: Date; total: string };

const MAX_LINES = 200;
const MAX_QUANTITY = 99;
const PAGE_SIZE = 50;

const COLUMNS = `id, status, created_at, name, phone, area, address, landmark, total, (
  SELECT COALESCE(json_agg(json_build_object('name', i.name, 'price', i.price, 'quantity', i.quantity) ORDER BY i.position), '[]')
  FROM order_items i WHERE i.order_id = orders.id
) AS items`;

const toOrder = ({ created_at, total, ...row }: OrderRow): Order => ({
  ...row,
  createdAt: created_at.toISOString(),
  total: Number(total),
});

const isId = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0 && (value as number) < 2 ** 31;

export function readOrder(body: unknown): OrderInput {
  const { requestId, addressId, items } = (body ?? {}) as Record<string, unknown>;
  if (typeof requestId !== "string" || !/^[\w-]{16,64}$/.test(requestId)) throw new HttpError(400, "Invalid order");
  if (!isId(addressId)) throw new HttpError(400, "Choose a delivery address");
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, "Your cart is empty");
  if (items.length > MAX_LINES) throw new HttpError(400, "That order is too large");
  const lines = items.map((item: unknown) => {
    const { id, quantity } = (item ?? {}) as Record<string, unknown>;
    if (typeof id !== "string" || !Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > MAX_QUANTITY) {
      throw new HttpError(400, "Invalid order");
    }
    return { id, quantity: quantity as number };
  });
  if (new Set(lines.map(({ id }) => id)).size !== lines.length) throw new HttpError(400, "Invalid order");
  return { requestId, addressId, items: lines };
}

/** Saves an order at today's menu prices, whatever the website was showing. null: there is no such customer. */
export function placeOrder(pool: pg.Pool, uid: string, { requestId, addressId, items }: OrderInput): Promise<Order | null> {
  return inTransaction(pool, async (client) => {
    // The lock makes a retry wait for the first attempt, and then find its order.
    const customers = await client.query<{ id: number; name: string | null; phone: string | null }>(
      "SELECT id, name, phone FROM customers WHERE firebase_uid = $1 FOR UPDATE",
      [uid],
    );
    const customer = customers.rows[0];
    if (!customer) return null;

    const existing = await client.query<OrderRow>(`SELECT ${COLUMNS} FROM orders WHERE customer_id = $1 AND request_id = $2`, [
      customer.id,
      requestId,
    ]);
    if (existing.rows[0]) return toOrder(existing.rows[0]);

    if (!customer.name || !customer.phone) throw new HttpError(409, "Add your name and phone number first");
    const addresses = await client.query<{ area: string; address: string; landmark: string }>(
      "SELECT area, address, landmark FROM customer_addresses WHERE id = $1 AND customer_id = $2",
      [addressId, customer.id],
    );
    const deliverTo = addresses.rows[0];
    if (!deliverTo) throw new HttpError(409, "That address is no longer saved");

    const menu = await client.query<{ id: string; name: string; price: string | null; on_sale: boolean }>(
      `SELECT i.id, i.name, i.price, i.is_available AND c.is_active AS on_sale
       FROM menu_items i JOIN categories c ON c.id = i.category_id WHERE i.id = ANY($1)`,
      [items.map(({ id }) => id)],
    );
    const byId = new Map(menu.rows.map((row) => [row.id, row]));
    const lines = items.map(({ id, quantity }) => {
      const item = byId.get(id);
      if (!item?.on_sale) {
        throw new HttpError(409, `${item?.name ?? "An item in your cart"} is not available now. Remove it from your cart to continue.`);
      }
      return { id, quantity, name: item.name, price: item.price };
    });
    // Added up in paise, so decimals can't drift.
    const paise = lines.reduce((sum, { price, quantity }) => sum + Math.round(Number(price ?? 0) * 100) * quantity, 0);

    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO orders (customer_id, request_id, name, phone, area, address, landmark, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [customer.id, requestId, customer.name, customer.phone, deliverTo.area, deliverTo.address, deliverTo.landmark, paise / 100],
    );
    const orderId = rows[0]!.id;
    await client.query(
      `INSERT INTO order_items (order_id, position, item_id, name, price, quantity)
       SELECT $1, line.position, line.item_id, line.name, line.price, line.quantity
       FROM unnest($2::text[], $3::text[], $4::numeric[], $5::int[]) WITH ORDINALITY AS line (item_id, name, price, quantity, position)`,
      [orderId, lines.map((l) => l.id), lines.map((l) => l.name), lines.map((l) => l.price), lines.map((l) => l.quantity)],
    );
    const saved = await client.query<OrderRow>(`SELECT ${COLUMNS} FROM orders WHERE id = $1`, [orderId]);
    return toOrder(saved.rows[0]!);
  });
}

export function readDecision(body: unknown): "confirmed" | "rejected" {
  const status = (body as { status?: unknown } | undefined)?.status;
  if (status !== "confirmed" && status !== "rejected") throw new HttpError(400, "Confirm or reject the order");
  return status;
}

/** Confirms or rejects an order. A confirmed one can still be rejected, but a rejected one stays rejected. */
export async function decideOrder(pool: pg.Pool, id: string, status: "confirmed" | "rejected"): Promise<Order> {
  if (!isId(Number(id))) throw new HttpError(404, "Not found");
  // Checked in the same statement, so two admins can't overwrite each other. Repeating a decision is harmless.
  const updated = await pool.query<OrderRow>(
    `UPDATE orders SET status = $2 WHERE id = $1 AND (status <> 'rejected' OR $2 = 'rejected') RETURNING ${COLUMNS}`,
    [Number(id), status],
  );
  if (updated.rows[0]) return toOrder(updated.rows[0]);
  const { rowCount } = await pool.query("SELECT 1 FROM orders WHERE id = $1", [Number(id)]);
  throw rowCount ? new HttpError(409, "This order was already rejected. Refresh to see it.") : new HttpError(404, "Not found");
}

export type OrderPage = { orders: Order[]; hasMore: boolean };

/** One page of everyone's orders, for the admin panel. `before` is the last order number already shown. */
export const listOrders = (pool: pg.Pool, before: unknown) => readPage(pool, before, "TRUE", []);

/** One page of a customer's own orders. */
export const listCustomerOrders = (pool: pg.Pool, uid: string, before: unknown) =>
  readPage(pool, before, "customer_id = (SELECT id FROM customers WHERE firebase_uid = $3)", [uid]);

/** Newest first. `filter` is SQL, with its values from $3 on. */
async function readPage(pool: pg.Pool, before: unknown, filter: string, values: string[]): Promise<OrderPage> {
  const cursor = before === undefined ? null : Number(before);
  if (cursor !== null && !isId(cursor)) throw new HttpError(400, "Invalid request");
  const { rows } = await pool.query<OrderRow>(
    `SELECT ${COLUMNS} FROM orders WHERE ($1::int IS NULL OR id < $1) AND ${filter} ORDER BY id DESC LIMIT $2`,
    [cursor, PAGE_SIZE + 1, ...values],
  );
  return { orders: rows.slice(0, PAGE_SIZE).map(toOrder), hasMore: rows.length > PAGE_SIZE };
}
