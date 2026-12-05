import { Hono } from "hono";
import type { AppBindings } from "../env";

export const healthRoutes = new Hono<AppBindings>().get("/health", (c) =>
  c.json({
    ok: true,
    service: "tableback-worker",
    environment: c.env.ENVIRONMENT ?? "unknown",
    time: new Date().toISOString(),
  }),
);
