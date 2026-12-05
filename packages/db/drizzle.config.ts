import { defineConfig } from "drizzle-kit";

/**
 * Migrations are plain SQL files applied by `wrangler d1 migrations apply`
 * (see apps/worker/wrangler.jsonc `migrations_dir`). drizzle-kit only generates them,
 * so no database credentials are needed here.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./drizzle",
  verbose: true,
  strict: true,
});
