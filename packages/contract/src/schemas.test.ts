import { describe, expect, it } from "vitest";
import {
  broadcastInputSchema,
  CONSENT_TEXT_VERSION,
  redeemInputSchema,
  rewardCodeSchema,
  shopSlugSchema,
  signupInputSchema,
} from "./schemas";

const validSignup = {
  name: "Aisha",
  email: "aisha@example.com",
  phone: "+60 12-345 6789",
  birthday: { month: 5, day: 17 },
  marketingConsent: true as const,
  consentTextVersion: CONSENT_TEXT_VERSION,
};

describe("signupInputSchema", () => {
  it("accepts a complete form", () => {
    expect(signupInputSchema.parse(validSignup).email).toBe("aisha@example.com");
  });

  it("requires explicit marketing consent (no review gating, no silent opt-in)", () => {
    expect(signupInputSchema.safeParse({ ...validSignup, marketingConsent: false }).success).toBe(
      false,
    );
    const { marketingConsent: _omit, ...withoutConsent } = validSignup;
    expect(signupInputSchema.safeParse(withoutConsent).success).toBe(false);
  });

  it("makes phone and birthday optional", () => {
    const { phone: _p, birthday: _b, ...minimal } = validSignup;
    expect(signupInputSchema.safeParse(minimal).success).toBe(true);
  });

  it("rejects bad email and impossible birthdays", () => {
    expect(signupInputSchema.safeParse({ ...validSignup, email: "nope" }).success).toBe(false);
    expect(
      signupInputSchema.safeParse({ ...validSignup, birthday: { month: 13, day: 1 } }).success,
    ).toBe(false);
  });
});

describe("codes and slugs", () => {
  it("accepts codes shaped like EMI-4821 only", () => {
    expect(rewardCodeSchema.safeParse("EMI-4821").success).toBe(true);
    expect(rewardCodeSchema.safeParse("emi-4821").success).toBe(false);
    expect(rewardCodeSchema.safeParse("EMI-48").success).toBe(false);
    expect(redeemInputSchema.safeParse({ code: "EMI-4821" }).success).toBe(true);
  });

  it("restricts shop slugs to URL-safe values", () => {
    expect(shopSlugSchema.safeParse("emi-cafe").success).toBe(true);
    expect(shopSlugSchema.safeParse("Emi Cafe").success).toBe(false);
    expect(shopSlugSchema.safeParse("-bad-").success).toBe(false);
  });
});

describe("broadcastInputSchema", () => {
  it("defaults to the email channel", () => {
    expect(
      broadcastInputSchema.parse({ subject: "Promo", body: "Half price Friday" }).channel,
    ).toBe("email");
  });
});
