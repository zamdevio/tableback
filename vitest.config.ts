import { defineConfig } from "vitest/config";

/** Repo-wide Vitest workspace: one project per package that has tests. */
export default defineConfig({
  test: {
    projects: [
      "packages/contract/vitest.config.ts",
      "packages/db/vitest.config.ts",
      "packages/mailer/vitest.config.ts",
      "apps/worker/vitest.config.ts",
    ],
  },
});
