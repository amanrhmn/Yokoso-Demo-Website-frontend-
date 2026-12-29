import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  timeout: 120000,
  expect: { timeout: 20000 },
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3100",
    channel: "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  },
});
