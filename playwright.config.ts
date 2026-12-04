import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env['CI'];
const LOCAL_URL = 'http://localhost:4200';
/** Point the suite at a deployment instead: `E2E_BASE_URL=https://… npm run e2e`. */
const REMOTE_URL = process.env['E2E_BASE_URL'];
const APP_URL = REMOTE_URL ?? LOCAL_URL;

/**
 * Starts the mock API and the dev server (which proxies /api to it), then runs
 * the specs in Chromium. Locally, already running servers are reused.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: 1,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: APP_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: REMOTE_URL
    ? []
    : [
        {
          command: 'npm run start:api',
          url: 'http://localhost:3001/api/health',
          env: { MOCK_API_LATENCY: '150' },
          reuseExistingServer: !CI,
          timeout: 60_000,
        },
        {
          command: 'npm start',
          url: APP_URL,
          reuseExistingServer: !CI,
          timeout: 180_000,
        },
      ],
});
