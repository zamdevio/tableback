import { describe, expect, it, vi } from "vitest";
import { ApiError, createApiClient } from "./client";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("createApiClient", () => {
  it("parses a public shop response and sends no auth header", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        slug: "emi-cafe",
        name: "Emi Cafe",
        welcomeOfferTitle: "Free appetizer",
        consentTextVersion: "v1",
      }),
    );
    const client = createApiClient({
      baseUrl: "https://api.example.com/",
      fetch: fetchMock as unknown as typeof fetch,
    });
    const shop = await client.public.getShop("emi-cafe");
    expect(shop.name).toBe("Emi Cafe");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.example.com/api/v1/public/emi-cafe");
    expect((init.headers as Record<string, string>).authorization).toBeUndefined();
  });

  it("sends the owner token on owner routes", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ customers: 1, codesIssued: 2, codesRedeemed: 1, messagesSent: 3 }),
    );
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      token: () => "secret",
      fetch: fetchMock as unknown as typeof fetch,
    });
    await client.owner.stats();
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer secret");
  });

  it("throws ApiError with the parsed error body", async () => {
    const client = createApiClient({
      baseUrl: "https://api.example.com",
      fetch: (async () =>
        jsonResponse(
          { error: { code: "not_found", message: "No such shop" } },
          404,
        )) as typeof fetch,
    });
    await expect(client.public.getShop("nope")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "No such shop",
    });
    await expect(client.public.getShop("nope")).rejects.toBeInstanceOf(ApiError);
  });
});
