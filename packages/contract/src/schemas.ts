import { z } from "zod";

/** Version of the consent wording shown on the signup form. Bump when the text changes. */
export const CONSENT_TEXT_VERSION = "2026-12-v1";

export const idSchema = z.string().min(1).max(64);
export const isoDateTimeSchema = z.iso.datetime();

/** URL-safe shop slug used in the QR landing route `/r/:shop`. */
export const shopSlugSchema = z
  .string()
  .min(2)
  .max(48)
  .regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, "lowercase letters, digits and dashes only");

/** Single-use reward code, for example `EMI-4821`. */
export const rewardCodeSchema = z
  .string()
  .regex(/^[A-Z]{2,5}-\d{4}$/, "expected a code like EMI-4821");

/** Birthday as month and day only; the year is never required. */
export const birthdaySchema = z.object({
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
});

export const channelSchema = z.enum(["email", "sms", "whatsapp"]);
export type Channel = z.infer<typeof channelSchema>;

export const offerKindSchema = z.enum(["welcome", "birthday", "review", "referral"]);
export type OfferKind = z.infer<typeof offerKindSchema>;

export const codeStatusSchema = z.enum(["issued", "redeemed", "expired", "void"]);
export type CodeStatus = z.infer<typeof codeStatusSchema>;

export const messageKindSchema = z.enum([
  "welcome",
  "review_request",
  "birthday",
  "expiry_reminder",
  "referral",
  "broadcast",
]);
export type MessageKind = z.infer<typeof messageKindSchema>;

export const messageStatusSchema = z.enum(["queued", "sent", "failed", "skipped"]);
export type MessageStatus = z.infer<typeof messageStatusSchema>;

// ── Business ────────────────────────────────────────────────────────────────

export const businessSchema = z.object({
  id: idSchema,
  slug: shopSlugSchema,
  name: z.string().min(1).max(120),
  timezone: z.string().min(1).max(64),
  createdAt: isoDateTimeSchema,
});
export type Business = z.infer<typeof businessSchema>;

export const createBusinessInputSchema = z.object({
  slug: shopSlugSchema,
  name: z.string().min(1).max(120),
  timezone: z.string().min(1).max(64).default("UTC"),
});
export type CreateBusinessInput = z.infer<typeof createBusinessInputSchema>;

/** What the public QR landing page may know about a shop. */
export const publicShopSchema = z.object({
  slug: shopSlugSchema,
  name: z.string(),
  welcomeOfferTitle: z.string().nullable(),
  consentTextVersion: z.string(),
});
export type PublicShop = z.infer<typeof publicShopSchema>;

// ── Customer signup (public) ────────────────────────────────────────────────

/**
 * The QR form. Marketing consent is explicit and must be `true` to sign up for the reward:
 * the checkbox is never pre-ticked by the web app, and the worker stores when and under
 * which wording it was given (PDPA / GDPR-style opt-in).
 */
export const signupInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, "phone number looks invalid")
    .optional(),
  birthday: birthdaySchema.optional(),
  marketingConsent: z.literal(true, { error: "marketing consent is required to claim the reward" }),
  consentTextVersion: z.string().min(1).max(32),
  referralCode: z.string().trim().max(32).optional(),
});
export type SignupInput = z.infer<typeof signupInputSchema>;

export const signupResultSchema = z.object({
  customerId: idSchema,
  code: rewardCodeSchema,
  expiresAt: isoDateTimeSchema,
});
export type SignupResult = z.infer<typeof signupResultSchema>;

// ── Customers, offers, codes ────────────────────────────────────────────────

export const customerSchema = z.object({
  id: idSchema,
  businessId: idSchema,
  name: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  points: z.number().int(),
  marketingConsent: z.boolean(),
  unsubscribedAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
});
export type Customer = z.infer<typeof customerSchema>;

export const offerSchema = z.object({
  id: idSchema,
  businessId: idSchema,
  kind: offerKindSchema,
  title: z.string().min(1).max(120),
  description: z.string().max(500).nullable(),
  validDays: z.number().int().min(1).max(365),
  active: z.boolean(),
});
export type Offer = z.infer<typeof offerSchema>;

export const createOfferInputSchema = z.object({
  kind: offerKindSchema,
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional(),
  validDays: z.number().int().min(1).max(365).default(14),
});
export type CreateOfferInput = z.infer<typeof createOfferInputSchema>;

export const redeemInputSchema = z.object({
  code: rewardCodeSchema,
  locationId: idSchema.optional(),
});
export type RedeemInput = z.infer<typeof redeemInputSchema>;

export const redeemResultSchema = z.object({
  code: rewardCodeSchema,
  status: codeStatusSchema,
  offerTitle: z.string(),
  customerName: z.string(),
  pointsAwarded: z.number().int(),
});
export type RedeemResult = z.infer<typeof redeemResultSchema>;

// ── Messages and broadcasts ─────────────────────────────────────────────────

export const broadcastInputSchema = z.object({
  subject: z.string().trim().min(1).max(150),
  body: z.string().trim().min(1).max(5000),
  channel: channelSchema.default("email"),
});
export type BroadcastInput = z.infer<typeof broadcastInputSchema>;

export const broadcastResultSchema = z.object({
  broadcastId: idSchema,
  recipients: z.number().int().min(0),
  skippedNoConsent: z.number().int().min(0),
});
export type BroadcastResult = z.infer<typeof broadcastResultSchema>;

export const statsSchema = z.object({
  customers: z.number().int(),
  codesIssued: z.number().int(),
  codesRedeemed: z.number().int(),
  messagesSent: z.number().int(),
});
export type Stats = z.infer<typeof statsSchema>;

// ── Errors ──────────────────────────────────────────────────────────────────

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
