import { defineConfig, devices } from "@playwright/test";

import { cronSecret, databaseUrl } from "./e2e/database";
import { mailPort } from "./e2e/mail";
import { defaultLocale } from "./src/i18n/config";

const port = 3100;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  // `bun test` would also pick up *.spec.ts.
  testMatch: "**/*.e2e.ts",
  // The tests share one database.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, locale: defaultLocale, trace: "retain-on-failure" },
  projects: [
    { name: "setup", testMatch: "**/setup.e2e.ts" },
    {
      name: "chromium",
      testIgnore: "**/setup.e2e.ts",
      use: { ...devices["Desktop Chrome"], locale: defaultLocale },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: `bun run db:migrate && bun e2e/reset.ts && bun run build && bun run start --port ${port}`,
    url: baseURL,
    timeout: 180_000,
    env: {
      DATABASE_URL: databaseUrl,
      BETTER_AUTH_URL: baseURL,
      BETTER_AUTH_SECRET: "end-to-end-tests-only-not-a-real-secret",
      RESEND_API_KEY: "end-to-end",
      RESEND_BASE_URL: `http://localhost:${mailPort}`,
      EMAIL_FROM: "Homely <e2e@example.invalid>",
      CRON_SECRET: cronSecret,
    },
  },
});
