import { defineConfig, devices } from "@playwright/test";

const puerto = Number(process.env.E2E_PUERTO) || 4399;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: `http://127.0.0.1:${puerto}`,
    trace: "off",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "bun e2e/servidor.ts",
    url: `http://127.0.0.1:${puerto}/`,
    env: { E2E_PUERTO: String(puerto) },
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
