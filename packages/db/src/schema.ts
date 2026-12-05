import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/**
 * Tableback schema (SQLite / Cloudflare D1).
 *
 * Every tenant-owned table carries `business_id` so one deployment can serve several
 * branches or businesses later without a rewrite. Timestamps are ISO-8601 UTC strings.
 */

const id = () => text("id").primaryKey();
const createdAt = () =>
  text("created_at").notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`);

export const businesses = sqliteTable("businesses", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  timezone: text("timezone").notNull().default("UTC"),
  createdAt: createdAt(),
});

export const locations = sqliteTable(
  "locations",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("locations_business_idx").on(t.businessId)],
);

export const customers = sqliteTable(
  "customers",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    birthdayMonth: integer("birthday_month"),
    birthdayDay: integer("birthday_day"),
    points: integer("points").notNull().default(0),
    /** Explicit opt-in, recorded with when, where and under which wording. */
    marketingConsent: integer("marketing_consent", { mode: "boolean" }).notNull().default(false),
    consentAt: text("consent_at"),
    consentTextVersion: text("consent_text_version"),
    consentSource: text("consent_source"),
    /** Random secret embedded in every message's unsubscribe link. */
    unsubscribeToken: text("unsubscribe_token").notNull().unique(),
    unsubscribedAt: text("unsubscribed_at"),
    referralCode: text("referral_code").notNull(),
    referredByCustomerId: text("referred_by_customer_id"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("customers_business_email_uq").on(t.businessId, t.email),
    uniqueIndex("customers_business_referral_uq").on(t.businessId, t.referralCode),
    index("customers_business_birthday_idx").on(t.businessId, t.birthdayMonth, t.birthdayDay),
  ],
);

/** Reward templates: welcome, birthday, review thank-you, referral. */
export const offers = sqliteTable(
  "offers",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["welcome", "birthday", "review", "referral"] }).notNull(),
    title: text("title").notNull(),
    description: text("description"),
    validDays: integer("valid_days").notNull().default(14),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [index("offers_business_kind_idx").on(t.businessId, t.kind)],
);

/** Single-use codes such as EMI-4821. */
export const codes = sqliteTable(
  "codes",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    offerId: text("offer_id")
      .notNull()
      .references(() => offers.id),
    code: text("code").notNull(),
    status: text("status", { enum: ["issued", "redeemed", "expired", "void"] })
      .notNull()
      .default("issued"),
    issuedAt: text("issued_at").notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`),
    expiresAt: text("expires_at").notNull(),
    redeemedAt: text("redeemed_at"),
    expiryReminderSentAt: text("expiry_reminder_sent_at"),
  },
  (t) => [
    uniqueIndex("codes_business_code_uq").on(t.businessId, t.code),
    index("codes_customer_idx").on(t.customerId),
    index("codes_status_expiry_idx").on(t.status, t.expiresAt),
  ],
);

export const visits = sqliteTable(
  "visits",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    locationId: text("location_id").references(() => locations.id),
    source: text("source", { enum: ["qr", "redemption", "manual"] }).notNull(),
    reviewRequestSentAt: text("review_request_sent_at"),
    createdAt: createdAt(),
  },
  (t) => [index("visits_business_customer_idx").on(t.businessId, t.customerId)],
);

export const redemptions = sqliteTable(
  "redemptions",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    codeId: text("code_id")
      .notNull()
      .unique()
      .references(() => codes.id),
    locationId: text("location_id").references(() => locations.id),
    createdAt: createdAt(),
  },
  (t) => [index("redemptions_business_idx").on(t.businessId)],
);

export const pointsLedger = sqliteTable(
  "points_ledger",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    reason: text("reason").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("points_ledger_customer_idx").on(t.customerId)],
);

export const broadcasts = sqliteTable(
  "broadcasts",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    channel: text("channel", { enum: ["email", "sms", "whatsapp"] }).notNull(),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    recipientCount: integer("recipient_count").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("broadcasts_business_idx").on(t.businessId)],
);

/** Outbox and log of every message. `dedupe_key` makes cron sweeps idempotent. */
export const messages = sqliteTable(
  "messages",
  {
    id: id(),
    businessId: text("business_id")
      .notNull()
      .references(() => businesses.id, { onDelete: "cascade" }),
    customerId: text("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    broadcastId: text("broadcast_id").references(() => broadcasts.id),
    channel: text("channel", { enum: ["email", "sms", "whatsapp"] }).notNull(),
    kind: text("kind", {
      enum: ["welcome", "review_request", "birthday", "expiry_reminder", "referral", "broadcast"],
    }).notNull(),
    subject: text("subject"),
    status: text("status", { enum: ["queued", "sent", "failed", "skipped"] })
      .notNull()
      .default("queued"),
    dedupeKey: text("dedupe_key").notNull(),
    providerId: text("provider_id"),
    error: text("error"),
    scheduledFor: text("scheduled_for"),
    sentAt: text("sent_at"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("messages_business_dedupe_uq").on(t.businessId, t.dedupeKey),
    index("messages_status_scheduled_idx").on(t.status, t.scheduledFor),
  ],
);
