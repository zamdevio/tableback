import { Hono } from "hono";
import { cors } from "hono/cors";
import type { AppBindings } from "./env";
import { errorBody } from "./lib/errors";
import { healthRoutes } from "./routes/health";
import { ownerRoutes } from "./routes/owner";
import { publicRoutes } from "./routes/public";
import { unsubscribeRoutes } from "./routes/unsubscribe";

function allowedOrigins(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

export function createApp() {
  const app = new Hono<AppBindings>();

  app.use("*", async (c, next) => {
    const allowed = allowedOrigins(c.env?.ALLOWED_ORIGINS);
    return cors({
      origin: (origin) => (allowed.includes(origin) ? origin : null),
      allowHeaders: ["authorization", "content-type"],
      allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      maxAge: 600,
    })(c, next);
  });

  app.route("/", healthRoutes);
  app.route("/api/v1/public", publicRoutes);
  app.route("/api/v1/owner", ownerRoutes);
  app.route("/u", unsubscribeRoutes);

  app.notFound((c) => c.json(errorBody("not_found", "Route not found"), 404));
  app.onError((err, c) => {
    console.error("unhandled error", err);
    return c.json(errorBody("internal_error", "Something went wrong"), 500);
  });

  return app;
}

export type AppType = ReturnType<typeof createApp>;
