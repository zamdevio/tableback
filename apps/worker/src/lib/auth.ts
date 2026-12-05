import type { MiddlewareHandler } from "hono";
import type { AppBindings } from "../env";
import { fail } from "./errors";

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

/** Constant-time comparison of two secrets via their SHA-256 digests. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < da.length; i++) diff |= (da[i] ?? 0) ^ (db[i] ?? 0);
  return diff === 0;
}

/**
 * Placeholder owner auth: a single bearer token from the `OWNER_API_TOKEN` secret.
 * Fails closed when the secret is not configured. Replaced by real owner sign-in (email one-time
 * code) in roadmap slice T-4.
 */
export const requireOwner: MiddlewareHandler<AppBindings> = async (c, next) => {
  const expected = c.env.OWNER_API_TOKEN;
  if (!expected) return fail(c, 503, "owner_auth_not_configured", "OWNER_API_TOKEN is not set");
  const header = c.req.header("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token || !(await safeEqual(token, expected))) {
    return fail(c, 401, "unauthorized", "Missing or invalid owner token");
  }
  await next();
};
