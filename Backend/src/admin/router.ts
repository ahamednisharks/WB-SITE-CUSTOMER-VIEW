import express from "express";
import type pg from "pg";
import { decideOrder, listOrders, readDecision } from "../orders.js";
import {
  addCategory,
  addItem,
  getMenu,
  orderCategories,
  orderItems,
  readCategory,
  readIds,
  readItem,
  updateCategory,
  updateItem,
} from "./menu.js";
import { createAdminSessions, type AdminLogin } from "./session.js";
import { MAX_IMAGE_BYTES, saveImage } from "./uploads.js";

export type AdminOptions = {
  /** The admin panel's address. */
  origin: string;
  /** null turns signing in off. */
  login: AdminLogin | null;
  uploadsDir: string;
};

/** Everything under /api/admin. All of it except /login needs a signed-in admin. */
export function createAdminRouter(pool: pg.Pool, { login, uploadsDir }: AdminOptions) {
  const router = express.Router();
  const sessions = createAdminSessions(pool, login);

  router.post("/login", express.json({ limit: "10kb" }), async (req, res) => {
    res.json({ token: await sessions.signIn(req.ip ?? "", req.body?.username, req.body?.password) });
  });

  router.use(sessions.requireAdmin);

  router.post("/logout", async (req, res) => {
    await sessions.signOut(req);
    res.json({});
  });

  // Before express.json(), which would leave a photo's bytes alone but limits everything else to 100 KB.
  router.post("/images", express.raw({ type: "image/*", limit: MAX_IMAGE_BYTES }), async (req, res) => {
    res.status(201).json({ image: await saveImage(uploadsDir, req.body) });
  });

  router.use(express.json({ limit: "100kb" }));

  router.get("/me", (_req, res) => {
    res.json({ username: login?.username });
  });

  router.get("/menu", async (_req, res) => {
    res.json({ categories: await getMenu(pool) });
  });

  router.get("/orders", async (req, res) => {
    res.json(await listOrders(pool, req.query.before));
  });

  router.patch("/orders/:id", async (req, res) => {
    res.json({ order: await decideOrder(pool, req.params.id, readDecision(req.body)) });
  });

  router.post("/items", async (req, res) => {
    res.status(201).json(await addItem(pool, readItem(req.body)));
  });
  router.patch("/items/:id", async (req, res) => {
    res.json(await updateItem(pool, req.params.id, readItem(req.body)));
  });

  router.post("/categories", async (req, res) => {
    res.status(201).json(await addCategory(pool, readCategory(req.body)));
  });
  router.put("/categories/order", async (req, res) => {
    await orderCategories(pool, readIds(req.body));
    res.json({});
  });
  router.patch("/categories/:id", async (req, res) => {
    res.json(await updateCategory(pool, req.params.id, readCategory(req.body)));
  });
  router.put("/categories/:id/items/order", async (req, res) => {
    await orderItems(pool, req.params.id, readIds(req.body));
    res.json({});
  });

  return router;
}
