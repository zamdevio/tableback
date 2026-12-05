import type { ApiErrorBody } from "@tableback/contract";
import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { z } from "zod";

export function errorBody(
  code: string,
  message: string,
  issues?: ApiErrorBody["error"]["issues"],
): ApiErrorBody {
  return { error: { code, message, ...(issues ? { issues } : {}) } };
}

export function fail(c: Context, status: ContentfulStatusCode, code: string, message: string) {
  return c.json(errorBody(code, message), status);
}

/** Scaffold marker: the route exists and validates input, but the feature is not built yet. */
export function notImplemented(c: Context, slice: string) {
  return fail(c, 501, "not_implemented", `Not implemented yet (roadmap slice ${slice})`);
}

export type ParseResult<T> = { ok: true; data: T } | { ok: false; response: Response };

/** Parses a JSON body with a zod schema and returns a 400 in the shared error shape on failure. */
export async function parseJson<S extends z.ZodType>(
  c: Context,
  schema: S,
): Promise<ParseResult<z.infer<S>>> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    return { ok: false, response: fail(c, 400, "invalid_json", "Request body must be JSON") };
  }
  const parsed = schema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };
  const issues = parsed.error.issues.map((i) => ({
    path: i.path.join("."),
    message: i.message,
  }));
  return {
    ok: false,
    response: c.json(errorBody("validation_error", "Invalid request", issues), 400),
  };
}
