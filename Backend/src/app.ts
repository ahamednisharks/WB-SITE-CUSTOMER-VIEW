import express, { type ErrorRequestHandler } from "express";
import type pg from "pg";
import { getSiteData } from "./site.js";

export function createApp(pool: pg.Pool) {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/health", async (_req, res) => {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  });

  app.get("/api/site", async (_req, res) => {
    res.json(await getSiteData(pool));
  });

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Express recognises an error handler by its four parameters.
  const onError: ErrorRequestHandler = (error, _req, res, next) => {
    console.error(error);
    if (res.headersSent) return next(error);
    res.status(500).json({ error: "Something went wrong" });
  };
  app.use(onError);

  return app;
}
