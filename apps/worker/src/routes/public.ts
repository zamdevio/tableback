import { shopSlugSchema, signupInputSchema } from "@tableback/contract";
import { Hono } from "hono";
import type { AppBindings } from "../env";
import { fail, notImplemented, parseJson } from "../lib/errors";

/** Public routes behind the table QR code. No account, no token. */
export const publicRoutes = new Hono<AppBindings>()
  // Shop info for the landing page. Slice T-1.
  .get("/:shop", (c) => {
    if (!shopSlugSchema.safeParse(c.req.param("shop")).success) {
      return fail(c, 404, "not_found", "Unknown shop");
    }
    return notImplemented(c, "T-1");
  })
  // Form submit: create customer, record consent, issue the welcome code. Slice T-1.
  .post("/:shop/signup", async (c) => {
    if (!shopSlugSchema.safeParse(c.req.param("shop")).success) {
      return fail(c, 404, "not_found", "Unknown shop");
    }
    const body = await parseJson(c, signupInputSchema);
    if (!body.ok) return body.response;
    return notImplemented(c, "T-1");
  });
