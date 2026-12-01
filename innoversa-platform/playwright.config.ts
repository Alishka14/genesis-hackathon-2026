import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } }, grepInvert: /@mobile/ },
    { name: "mobile", use: { ...devices["iPhone 13"], browserName: "chromium" }, grep: /@mobile/ },
  ],
  webServer: {
    // Requires `npm run build` first. Uses an isolated data directory.
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/ru/`,
    reuseExistingServer: false,
    env: { DATA_DIR: ".data-e2e", DASHBOARD_ACCESS_CODE: "e2e-code" },
    timeout: 60_000,
  },
});
