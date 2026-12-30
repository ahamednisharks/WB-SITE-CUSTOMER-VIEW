import express, { type ErrorRequestHandler, type Response } from "express";
import type pg from "pg";
import { createAdminRouter, type AdminOptions } from "./admin/router.js";
import { requireSignIn, type Identity, type VerifyToken } from "./auth.js";
import {
  addAddress,
  deleteAddress,
  getCustomer,
  readAddress,
  readProfile,
  setDefaultAddress,
  signIn,
  updateAddress,
  updateProfile,
  type Customer,
} from "./customers.js";
import { HttpError } from "./http-error.js";
import { listCustomerOrders, placeOrder, readOrder } from "./orders.js";
import { getSiteData } from "./site.js";

export type AppOptions = {
  /** null turns the account endpoints off (503); the menu keeps working. */
  verifyToken: VerifyToken | null;
  /** The website allowed to call the API from a browser. */
  frontendOrigin: string;
  /** Left out, there is no admin API. */
  admin?: AdminOptions;
};

export function createApp(pool: pg.Pool, { verifyToken, frontendOrigin, admin }: AppOptions) {
  const app = express();
  app.disable("x-powered-by");
  const origins = [frontendOrigin, ...(admin ? [admin.origin] : [])];

  app.use((req, res, next) => {
    res.vary("Origin");
    const origin = req.get("Origin");
    if (origin && origins.includes(origin)) {
      res.set({
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE",
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
        "Access-Control-Max-Age": "600",
      });
    }
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.get("/api/health", async (_req, res) => {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  });

  app.get("/api/site", async (_req, res) => {
    res.json(await getSiteData(pool));
  });

  const signedIn = requireSignIn(verifyToken);
  const identityOf = (res: Response) => res.locals.identity as Identity;
  const sendCustomer = (res: Response, customer: Customer | null) => {
    if (customer) res.json({ customer });
    else res.status(404).json({ error: "No account yet" });
  };

  app.post("/api/auth/login", signedIn, async (_req, res) => {
    res.json(await signIn(pool, identityOf(res)));
  });

  app.get("/api/me", signedIn, async (_req, res) => {
    sendCustomer(res, await getCustomer(pool, identityOf(res).uid));
  });

  const jsonBody = express.json({ limit: "10kb" });

  app.patch("/api/me", signedIn, jsonBody, async (req, res) => {
    sendCustomer(res, await updateProfile(pool, identityOf(res).uid, readProfile(req.body)));
  });

  const addressId = (id: unknown) => {
    if (typeof id !== "string" || !/^[0-9]{1,9}$/.test(id)) throw new HttpError(404, "Not found");
    return Number(id);
  };

  // Each of these answers with the whole customer, so the website never has to work out the new default.
  app.post("/api/me/addresses", signedIn, jsonBody, async (req, res) => {
    sendCustomer(res, await addAddress(pool, identityOf(res).uid, readAddress(req.body)));
  });

  app.put("/api/me/addresses/:id", signedIn, jsonBody, async (req, res) => {
    sendCustomer(res, await updateAddress(pool, identityOf(res).uid, addressId(req.params.id), readAddress(req.body)));
  });

  app.put("/api/me/addresses/:id/default", signedIn, async (req, res) => {
    sendCustomer(res, await setDefaultAddress(pool, identityOf(res).uid, addressId(req.params.id)));
  });

  app.delete("/api/me/addresses/:id", signedIn, async (req, res) => {
    sendCustomer(res, await deleteAddress(pool, identityOf(res).uid, addressId(req.params.id)));
  });

  app.get("/api/me/orders", signedIn, async (req, res) => {
    res.json(await listCustomerOrders(pool, identityOf(res).uid, req.query.before));
  });

  // A full cart is larger than the other requests.
  app.post("/api/me/orders", signedIn, express.json({ limit: "50kb" }), async (req, res) => {
    const order = await placeOrder(pool, identityOf(res).uid, readOrder(req.body));
    if (order) res.json({ order });
    else res.status(404).json({ error: "No account yet" });
  });

  if (admin) {
    app.use("/api/admin", createAdminRouter(pool, admin));
    // Each upload has a new name, so browsers can keep them for good.
    app.use(
      "/uploads",
      express.static(admin.uploadsDir, {
        index: false,
        immutable: true,
        maxAge: "1y",
        setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
      }),
    );
  }

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Express recognises an error handler by its four parameters.
  const onError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    // Set by express.json() for a malformed or oversized body.
    if (error?.status >= 400 && error.status < 500) {
      res.status(error.status).json({ error: "Invalid request" });
      return;
    }
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  };
  app.use(onError);

  return app;
}
