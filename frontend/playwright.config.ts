import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 65000,
  expect: { timeout: 12000 },
  use: {
    baseURL: "http://localhost:3130",
    viewport: { width: 1360, height: 900 },
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: {
    command: "npm run dev -- --webpack -p 3130",
    url: "http://localhost:3130",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
