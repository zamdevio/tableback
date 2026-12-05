import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { name: "@tableback/mailer", include: ["src/**/*.test.ts"] },
});
