import {
  broadcastInputSchema,
  createBusinessInputSchema,
  createOfferInputSchema,
  redeemInputSchema,
} from "@tableback/contract";
import { Hono } from "hono";
import type { AppBindings } from "../env";
import { requireOwner } from "../lib/auth";
import { notImplemented, parseJson } from "../lib/errors";

/** Owner routes. Every handler validates input first, then answers 501 until its slice lands. */
export const ownerRoutes = new Hono<AppBindings>()
  .use("*", requireOwner)
  .post("/businesses", async (c) => {
    const body = await parseJson(c, createBusinessInputSchema);
    if (!body.ok) return body.response;
    return notImplemented(c, "T-1");
  })
  .get("/customers", (c) => notImplemented(c, "T-2"))
  .get("/offers", (c) => notImplemented(c, "T-1"))
  .post("/offers", async (c) => {
    const body = await parseJson(c, createOfferInputSchema);
    if (!body.ok) return body.response;
    return notImplemented(c, "T-1");
  })
  .post("/redemptions", async (c) => {
    const body = await parseJson(c, redeemInputSchema);
    if (!body.ok) return body.response;
    return notImplemented(c, "T-3");
  })
  .post("/broadcasts", async (c) => {
    const body = await parseJson(c, broadcastInputSchema);
    if (!body.ok) return body.response;
    return notImplemented(c, "T-5");
  })
  .get("/stats", (c) => notImplemented(c, "T-6"));
