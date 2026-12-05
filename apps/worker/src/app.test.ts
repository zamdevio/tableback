import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import type { Env } from "./env";
import { runScheduledAutomations } from "./scheduled";

const app = createApp();
const env = {
  ENVIRONMENT: "test",
  OWNER_API_TOKEN: "test-owner-token",
  ALLOWED_ORIGINS: "http://localhost:5173",
} as unknown as Env;

const json = (body: unknown, headers: Record<string, string> = {}): RequestInit => ({
  method: "POST",
  headers: { "content-type": "application/json", ...headers },
  body: JSON.stringify(body),
});

describe("health", () => {
  it("GET /health returns ok", async () => {
    const res = await app.request("/health", {}, env);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, service: "tableback-worker" });
  });

  it("unknown routes return the shared error shape", async () => {
    const res = await app.request("/nope", {}, env);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: { code: "not_found", message: "Route not found" } });
  });
});

describe("cors", () => {
  it("allows configured origins only", async () => {
    const ok = await app.request("/health", { headers: { origin: "http://localhost:5173" } }, env);
    expect(ok.headers.get("access-control-allow-origin")).toBe("http://localhost:5173");
    const bad = await app.request("/health", { headers: { origin: "https://evil.example" } }, env);
    expect(bad.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("public signup route", () => {
  const valid = {
    name: "Aisha",
    email: "aisha@example.com",
    marketingConsent: true,
    consentTextVersion: "2026-12-v1",
  };

  it("rejects a signup without marketing consent with a 400", async () => {
    const res = await app.request(
      "/api/v1/public/emi-cafe/signup",
      json({ ...valid, marketingConsent: false }),
      env,
    );
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string; issues: { path: string }[] } };
    expect(body.error.code).toBe("validation_error");
    expect(body.error.issues.map((i) => i.path)).toContain("marketingConsent");
  });

  it("accepts a valid body and reports the slice as not implemented yet", async () => {
    const res = await app.request("/api/v1/public/emi-cafe/signup", json(valid), env);
    expect(res.status).toBe(501);
  });

  it("404s on a malformed shop slug", async () => {
    const res = await app.request("/api/v1/public/Bad%20Slug/signup", json(valid), env);
    expect(res.status).toBe(404);
  });
});

describe("owner routes", () => {
  it("require the owner token", async () => {
    const res = await app.request("/api/v1/owner/stats", {}, env);
    expect(res.status).toBe(401);
    const wrong = await app.request(
      "/api/v1/owner/stats",
      { headers: { authorization: "Bearer nope" } },
      env,
    );
    expect(wrong.status).toBe(401);
  });

  it("fail closed when OWNER_API_TOKEN is not configured", async () => {
    const res = await app.request(
      "/api/v1/owner/stats",
      { headers: { authorization: "Bearer anything" } },
      { ...env, OWNER_API_TOKEN: undefined } as unknown as Env,
    );
    expect(res.status).toBe(503);
  });

  it("validate bodies for authenticated owners", async () => {
    const auth = { authorization: "Bearer test-owner-token" };
    const bad = await app.request("/api/v1/owner/redemptions", json({ code: "bad" }, auth), env);
    expect(bad.status).toBe(400);
    const good = await app.request(
      "/api/v1/owner/redemptions",
      json({ code: "EMI-4821" }, auth),
      env,
    );
    expect(good.status).toBe(501);
  });
});

describe("scheduled automations", () => {
  it("runs every job once and reports them", async () => {
    const results = await runScheduledAutomations(env, new Date("2026-12-05T00:00:00Z"));
    expect(results.map((r) => r.job)).toEqual([
      "review_requests",
      "birthday_rewards",
      "expiry_reminders",
    ]);
  });
});
