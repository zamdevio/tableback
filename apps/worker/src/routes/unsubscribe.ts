import { Hono } from "hono";
import type { AppBindings } from "../env";
import { notImplemented } from "../lib/errors";

/**
 * One-click unsubscribe. The token is the customer's `unsubscribe_token`; no login needed.
 * Must work without JavaScript and honour RFC 8058 `List-Unsubscribe-Post`. Slice D-1.
 */
export const unsubscribeRoutes = new Hono<AppBindings>()
  .get("/:token", (c) => notImplemented(c, "D-1"))
  .post("/:token", (c) => notImplemented(c, "D-1"));
