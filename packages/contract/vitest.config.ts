import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { name: "@tableback/contract", include: ["src/**/*.test.ts"] },
});
