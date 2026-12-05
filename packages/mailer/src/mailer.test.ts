import { describe, expect, it, vi } from "vitest";
import { createConsoleMailer, createMailer, createResendMailer } from "./index";

const message = {
  to: "aisha@example.com",
  subject: "Your free appetizer",
  text: "Show EMI-4821 at the counter.",
  unsubscribeUrl: "https://example.com/u/abc",
  idempotencyKey: "welcome:1",
};

describe("console mailer", () => {
  it("records messages and never sends", async () => {
    const lines: string[] = [];
    const mailer = createConsoleMailer((l) => lines.push(l));
    const result = await mailer.send(message);
    expect(result.ok).toBe(true);
    expect(mailer.sent).toHaveLength(1);
    expect(lines[0]).toContain("aisha@example.com");
  });
});

describe("resend mailer", () => {
  it("posts to Resend with auth, idempotency key and List-Unsubscribe headers", async () => {
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ id: "re_123" }), { status: 200 }),
    );
    const mailer = createResendMailer({
      apiKey: "re_test",
      from: "Emi <hello@example.com>",
      fetch: fetchMock as unknown as typeof fetch,
    });
    const result = await mailer.send(message);
    expect(result).toEqual({ ok: true, providerId: "re_123" });
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers.authorization).toBe("Bearer re_test");
    expect(headers["idempotency-key"]).toBe("welcome:1");
    const body = JSON.parse(init.body as string);
    expect(body.to).toEqual(["aisha@example.com"]);
    expect(body.headers["List-Unsubscribe"]).toBe("<https://example.com/u/abc>");
  });

  it("returns the provider error instead of throwing", async () => {
    const mailer = createResendMailer({
      apiKey: "bad",
      from: "x@example.com",
      fetch: (async () =>
        new Response(JSON.stringify({ message: "API key is invalid" }), {
          status: 401,
        })) as typeof fetch,
    });
    expect(await mailer.send(message)).toEqual({ ok: false, error: "API key is invalid" });
  });
});

describe("createMailer", () => {
  it("defaults to console and validates resend config", () => {
    expect(createMailer({}).name).toBe("console");
    expect(() => createMailer({ provider: "resend" })).toThrow(/RESEND_API_KEY/);
    expect(createMailer({ provider: "resend", resendApiKey: "k", from: "a@b.c" }).name).toBe(
      "resend",
    );
  });
});
