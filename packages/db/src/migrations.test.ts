import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "drizzle");

function migrate(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    db.exec(readFileSync(join(dir, file), "utf8").replaceAll("--> statement-breakpoint", ""));
  }
  return db;
}

function seed(db: DatabaseSync) {
  db.prepare("INSERT INTO businesses (id, slug, name) VALUES ('b1', 'emi-cafe', 'Emi Cafe')").run();
  db.prepare(
    `INSERT INTO customers (id, business_id, name, email, unsubscribe_token, referral_code)
     VALUES ('c1', 'b1', 'Aisha', 'aisha@example.com', 'tok1', 'REF1')`,
  ).run();
  db.prepare(
    "INSERT INTO offers (id, business_id, kind, title) VALUES ('o1', 'b1', 'welcome', 'Free appetizer')",
  ).run();
}

describe("initial migration", () => {
  it("creates every table and keeps business_id on tenant-owned tables", () => {
    const db = migrate();
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .all() as { name: string }[];
    const names = tables.map((t) => t.name).sort();
    expect(names).toEqual([
      "broadcasts",
      "businesses",
      "codes",
      "customers",
      "locations",
      "messages",
      "offers",
      "points_ledger",
      "redemptions",
      "visits",
    ]);
    for (const name of names.filter((n) => n !== "businesses")) {
      const cols = db.prepare(`PRAGMA table_info(${name})`).all() as { name: string }[];
      expect(
        cols.map((c) => c.name),
        `${name}.business_id`,
      ).toContain("business_id");
    }
  });

  it("stores consent evidence and an unsubscribe token on customers", () => {
    const db = migrate();
    const cols = (db.prepare("PRAGMA table_info(customers)").all() as { name: string }[]).map(
      (c) => c.name,
    );
    expect(cols).toEqual(
      expect.arrayContaining([
        "marketing_consent",
        "consent_at",
        "consent_text_version",
        "unsubscribe_token",
        "unsubscribed_at",
      ]),
    );
  });

  it("defaults marketing consent to off", () => {
    const db = migrate();
    seed(db);
    const row = db
      .prepare("SELECT marketing_consent AS c FROM customers WHERE id = 'c1'")
      .get() as {
      c: number;
    };
    expect(row.c).toBe(0);
  });

  it("enforces one customer per email per business and unique codes per business", () => {
    const db = migrate();
    seed(db);
    expect(() =>
      db
        .prepare(
          `INSERT INTO customers (id, business_id, name, email, unsubscribe_token, referral_code)
           VALUES ('c2', 'b1', 'Dup', 'aisha@example.com', 'tok2', 'REF2')`,
        )
        .run(),
    ).toThrow(/UNIQUE/);

    const insertCode = (id: string) =>
      db
        .prepare(
          `INSERT INTO codes (id, business_id, customer_id, offer_id, code, expires_at)
           VALUES (?, 'b1', 'c1', 'o1', 'EMI-4821', '2026-12-19T00:00:00Z')`,
        )
        .run(id);
    insertCode("k1");
    expect(() => insertCode("k2")).toThrow(/UNIQUE/);
  });

  it("allows a code to be redeemed only once", () => {
    const db = migrate();
    seed(db);
    db.prepare(
      `INSERT INTO codes (id, business_id, customer_id, offer_id, code, expires_at)
       VALUES ('k1', 'b1', 'c1', 'o1', 'EMI-4821', '2026-12-19T00:00:00Z')`,
    ).run();
    const redeem = (id: string) =>
      db
        .prepare("INSERT INTO redemptions (id, business_id, code_id) VALUES (?, 'b1', 'k1')")
        .run(id);
    redeem("r1");
    expect(() => redeem("r2")).toThrow(/UNIQUE/);
  });

  it("makes message sends idempotent through dedupe_key", () => {
    const db = migrate();
    seed(db);
    const insert = (id: string) =>
      db
        .prepare(
          `INSERT INTO messages (id, business_id, customer_id, channel, kind, dedupe_key)
           VALUES (?, 'b1', 'c1', 'email', 'birthday', 'birthday:c1:2026')`,
        )
        .run(id);
    insert("m1");
    expect(() => insert("m2")).toThrow(/UNIQUE/);
  });
});
