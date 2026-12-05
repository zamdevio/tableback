import type { z } from "zod";
import {
  type ApiErrorBody,
  apiErrorSchema,
  type BroadcastInput,
  broadcastResultSchema,
  businessSchema,
  type CreateBusinessInput,
  type CreateOfferInput,
  customerSchema,
  offerSchema,
  publicShopSchema,
  type RedeemInput,
  redeemResultSchema,
  type SignupInput,
  signupResultSchema,
  statsSchema,
} from "./schemas";

export class ApiError extends Error {
  readonly status: number;
  readonly body: ApiErrorBody | null;

  constructor(status: number, body: ApiErrorBody | null) {
    super(body?.error.message ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export interface ApiClientOptions {
  /** Worker origin, for example `https://tableback.example.workers.dev`. No trailing slash needed. */
  baseUrl: string;
  /** Owner token for `/api/v1/owner/*`. Public routes work without it. */
  token?: string | (() => string | undefined);
  fetch?: typeof fetch;
}

/**
 * Typed client shared by the web app and, later, the Expo owner app. Every response is
 * parsed with the same zod schemas the worker uses, so drift fails loudly.
 */
export function createApiClient(options: ApiClientOptions) {
  const base = options.baseUrl.replace(/\/+$/, "");
  const doFetch = options.fetch ?? fetch;

  async function request<S extends z.ZodType>(
    method: string,
    path: string,
    schema: S,
    body?: unknown,
    auth = false,
  ): Promise<z.infer<S>> {
    const headers: Record<string, string> = { accept: "application/json" };
    if (body !== undefined) headers["content-type"] = "application/json";
    if (auth) {
      const token = typeof options.token === "function" ? options.token() : options.token;
      if (token) headers.authorization = `Bearer ${token}`;
    }
    const res = await doFetch(`${base}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const parsed = apiErrorSchema.safeParse(json);
      throw new ApiError(res.status, parsed.success ? parsed.data : null);
    }
    return schema.parse(json);
  }

  const enc = encodeURIComponent;

  return {
    public: {
      getShop: (slug: string) => request("GET", `/api/v1/public/${enc(slug)}`, publicShopSchema),
      signup: (slug: string, input: SignupInput) =>
        request("POST", `/api/v1/public/${enc(slug)}/signup`, signupResultSchema, input),
    },
    owner: {
      createBusiness: (input: CreateBusinessInput) =>
        request("POST", "/api/v1/owner/businesses", businessSchema, input, true),
      listCustomers: () =>
        request("GET", "/api/v1/owner/customers", customerSchema.array(), undefined, true),
      listOffers: () =>
        request("GET", "/api/v1/owner/offers", offerSchema.array(), undefined, true),
      createOffer: (input: CreateOfferInput) =>
        request("POST", "/api/v1/owner/offers", offerSchema, input, true),
      redeem: (input: RedeemInput) =>
        request("POST", "/api/v1/owner/redemptions", redeemResultSchema, input, true),
      broadcast: (input: BroadcastInput) =>
        request("POST", "/api/v1/owner/broadcasts", broadcastResultSchema, input, true),
      stats: () => request("GET", "/api/v1/owner/stats", statsSchema, undefined, true),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
