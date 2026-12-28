import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  functions: {
    api: {
      name: "Kelas AI Praktis API",
      source: "functions/api/index.ts",
      env: {
        AUTH_SECRET: { value: process.env.AUTH_SECRET, required: true },
        ADMIN_PIN_HASH: { value: process.env.ADMIN_PIN_HASH, required: true },
        ALLOWED_ORIGINS: { value: process.env.ALLOWED_ORIGINS, required: true },
      },
    },
  },
  branch: () => ({
    functions: {
      api: { runtime: "nodejs24" },
    },
  }),
});
