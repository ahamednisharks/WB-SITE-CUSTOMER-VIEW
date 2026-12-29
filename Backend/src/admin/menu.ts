import type pg from "pg";
import { inTransaction } from "../db/setup.js";
import { HttpError } from "../http-error.js";
import { text } from "../input.js";

export const CATEGORY_ICONS = ["cake", "snack", "cup", "ice-cream", "wrap"] as const;

export type AdminItem = {
  id: string;
  categoryId: string;
  name: string;
  price: number | null;
  unit: string | null;
  image: string | null;
  isAvailable: boolean;
  isFavourite: boolean;
};

export type AdminCategory = {
  id: string;
  title: string;
  description: string;
  icon: string;
  isActive: boolean;
  items: AdminItem[];
};

export type ItemInput = Omit<AdminItem, "id">;
export type CategoryInput = Omit<AdminCategory, "id" | "items">;

// ---- Reading what the panel sends ----

type Body = Record<string, unknown>;

function bool(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") throw new HttpError(400, `${label} must be true or false`);
  return value;
}

function price(value: unknown): number | null {
  if (value === null) return null;
  if (typeof value !== "number" || !(value >= 0 && value <= 100_000) || Number(value.toFixed(2)) !== value) {
    throw new HttpError(400, "Price must be between 0 and 1,00,000, with at most 2 decimals");
  }
  return value;
}

function image(value: unknown): string | null {
  if (value === null) return null;
  // A photo from the website's own folder, or one uploaded here.
  if (typeof value !== "string" || value.length > 300 || !/^\/(images|uploads)\/[^/\\]+$/.test(value)) {
    throw new HttpError(400, "That photo can't be used. Please upload it again.");
  }
  return value;
}

/** Checks only the fields that were sent, so the same rules serve adding and editing. */
function readFields<T>(body: unknown, rules: { [K in keyof T]: (value: unknown) => T[K] }): Partial<T> {
  if (typeof body !== "object" || body === null) throw new HttpError(400, "Invalid request");
  const result: Partial<T> = {};
  for (const key of Object.keys(rules) as (keyof T & string)[]) {
    if ((body as Body)[key] !== undefined) result[key] = rules[key]((body as Body)[key]);
  }
  return result;
}

export const readItem = (body: unknown) =>
  readFields<ItemInput>(body, {
    categoryId: (value) => text(value, "Category", 100),
    name: (value) => text(value, "Name", 80),
    price,
    unit: (value) => (value === null ? null : text(value, "Unit", 10)),
    image,
    isAvailable: (value) => bool(value, "Available"),
    isFavourite: (value) => bool(value, "Favourite"),
  });

export const readCategory = (body: unknown) =>
  readFields<CategoryInput>(body, {
    title: (value) => text(value, "Title", 60),
    description: (value) => text(value, "Description", 200),
    icon: (value) => {
      if (!CATEGORY_ICONS.includes(value as (typeof CATEGORY_ICONS)[number])) throw new HttpError(400, "Choose an icon");
      return value as string;
    },
    isActive: (value) => bool(value, "Visible"),
  });

export function readIds(body: unknown): string[] {
  const ids = (body as Body | undefined)?.ids;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string") || new Set(ids).size !== ids.length) {
    throw new HttpError(400, "Invalid order");
  }
  return ids as string[];
}

// ---- Database ----

type ItemRow = {
  id: string;
  category_id: string;
  name: string;
  price: string | null;
  unit: string | null;
  image: string | null;
  is_available: boolean;
  highlight_order: number | null;
};

const toItem = (row: ItemRow): AdminItem => ({
  id: row.id,
  categoryId: row.category_id,
  name: row.name,
  price: row.price === null ? null : Number(row.price),
  unit: row.unit,
  image: row.image,
  isAvailable: row.is_available,
  isFavourite: row.highlight_order !== null,
});

/** The whole menu, including what the website hides. */
export async function getMenu(pool: pg.Pool): Promise<AdminCategory[]> {
  const [categories, items] = await Promise.all([
    pool.query("SELECT * FROM categories ORDER BY sort_order, id"),
    pool.query<ItemRow>("SELECT * FROM menu_items ORDER BY sort_order, id"),
  ]);
  return categories.rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    icon: row.icon,
    isActive: row.is_active,
    items: items.rows.filter((item) => item.category_id === row.id).map(toItem),
  }));
}

/** "Rose Milk" becomes "rose-milk", then "rose-milk-2" if that is taken. */
async function freeId(client: pg.PoolClient, table: "categories" | "menu_items", name: string): Promise<string> {
  const base =
    name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item";
  const { rows } = await client.query<{ id: string }>(`SELECT id FROM ${table} WHERE id = $1 OR id LIKE $1 || '-%'`, [base]);
  const taken = new Set(rows.map((row) => row.id));
  if (!taken.has(base)) return base;
  let number = 2;
  while (taken.has(`${base}-${number}`)) number++;
  return `${base}-${number}`;
}

/** One menu edit at a time, so two admins can't take the same id or position. */
function editMenu<T>(pool: pg.Pool, work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  return inTransaction(pool, async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext('menu'))");
    return work(client);
  });
}

async function requireCategory(client: pg.PoolClient, id: string) {
  const { rowCount } = await client.query("SELECT 1 FROM categories WHERE id = $1", [id]);
  if (!rowCount) throw new HttpError(400, "That category no longer exists");
}

const NEXT_ITEM = "(SELECT COALESCE(max(sort_order), 0) + 1 FROM menu_items WHERE category_id = $2)";
const NEXT_FAVOURITE = "(SELECT COALESCE(max(highlight_order), 0) + 1 FROM menu_items)";

export function addItem(pool: pg.Pool, input: Partial<ItemInput>): Promise<AdminItem> {
  const { categoryId, name, price = null, unit = null, image = null, isAvailable = true, isFavourite = false } = input;
  if (!name) throw new HttpError(400, "Name is required");
  if (!categoryId) throw new HttpError(400, "Category is required");

  return editMenu(pool, async (client) => {
    await requireCategory(client, categoryId);
    const { rows } = await client.query<ItemRow>(
      `INSERT INTO menu_items (id, category_id, name, price, unit, image, is_available, sort_order, highlight_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, ${NEXT_ITEM}, CASE WHEN $8::boolean THEN ${NEXT_FAVOURITE} END)
       RETURNING *`,
      [await freeId(client, "menu_items", name), categoryId, name, price, unit, image, isAvailable, isFavourite],
    );
    return toItem(rows[0]!);
  });
}

export function updateItem(pool: pg.Pool, id: string, changes: Partial<ItemInput>): Promise<AdminItem> {
  return editMenu(pool, async (client) => {
    const { rows: found } = await client.query<ItemRow>("SELECT * FROM menu_items WHERE id = $1", [id]);
    if (!found[0]) throw new HttpError(404, "That item no longer exists");
    const next = { ...toItem(found[0]), ...changes };
    if (next.categoryId !== found[0].category_id) await requireCategory(client, next.categoryId);

    const { rows } = await client.query<ItemRow>(
      `UPDATE menu_items SET
         sort_order = CASE WHEN category_id = $2 THEN sort_order ELSE ${NEXT_ITEM} END,
         category_id = $2, name = $3, price = $4, unit = $5, image = $6, is_available = $7,
         highlight_order = CASE WHEN $8::boolean THEN COALESCE(highlight_order, ${NEXT_FAVOURITE}) END
       WHERE id = $1 RETURNING *`,
      [id, next.categoryId, next.name, next.price, next.unit, next.image, next.isAvailable, next.isFavourite],
    );
    return toItem(rows[0]!);
  });
}

export function addCategory(pool: pg.Pool, input: Partial<CategoryInput>): Promise<{ id: string }> {
  const { title, description, icon, isActive = true } = input;
  if (!title) throw new HttpError(400, "Title is required");
  if (!description) throw new HttpError(400, "Description is required");
  if (!icon) throw new HttpError(400, "Choose an icon");

  return editMenu(pool, async (client) => {
    const id = await freeId(client, "categories", title);
    await client.query(
      `INSERT INTO categories (id, title, description, icon, is_active, sort_order)
       VALUES ($1, $2, $3, $4, $5, (SELECT COALESCE(max(sort_order), 0) + 1 FROM categories))`,
      [id, title, description, icon, isActive],
    );
    return { id };
  });
}

export async function updateCategory(pool: pg.Pool, id: string, changes: Partial<CategoryInput>): Promise<{ id: string }> {
  const { rowCount } = await pool.query(
    `UPDATE categories SET title = COALESCE($2, title), description = COALESCE($3, description),
       icon = COALESCE($4, icon), is_active = COALESCE($5, is_active) WHERE id = $1`,
    [id, changes.title, changes.description, changes.icon, changes.isActive],
  );
  if (!rowCount) throw new HttpError(404, "That category no longer exists");
  return { id };
}

/** Saves a new order. `ids` must be the full list, so an out-of-date page can't scramble it. */
async function saveOrder(client: pg.PoolClient, table: "categories" | "menu_items", current: string[], ids: string[]) {
  if (current.length !== ids.length || !current.every((id) => ids.includes(id))) {
    throw new HttpError(409, "The menu has changed. Refresh the page and try again.");
  }
  await client.query(
    `UPDATE ${table} t SET sort_order = o.position
     FROM unnest($1::text[]) WITH ORDINALITY AS o (id, position) WHERE t.id = o.id`,
    [ids],
  );
}

export function orderCategories(pool: pg.Pool, ids: string[]): Promise<void> {
  return editMenu(pool, async (client) => {
    const { rows } = await client.query<{ id: string }>("SELECT id FROM categories");
    await saveOrder(client, "categories", rows.map((row) => row.id), ids);
  });
}

export function orderItems(pool: pg.Pool, categoryId: string, ids: string[]): Promise<void> {
  return editMenu(pool, async (client) => {
    const { rows } = await client.query<{ id: string }>("SELECT id FROM menu_items WHERE category_id = $1", [categoryId]);
    await saveOrder(client, "menu_items", rows.map((row) => row.id), ids);
  });
}
