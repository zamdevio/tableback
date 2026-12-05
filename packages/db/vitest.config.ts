import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { name: "@tableback/db", include: ["src/**/*.test.ts"] },
});
