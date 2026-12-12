import { defineConfig, devices } from '@playwright/test';

/**
 * E2E of the ERP: its production build (the PWA, service worker included) against the API on a
 * fresh local database holding the demo catalogue and two e2e users (`db:e2e:erp`). The tests
 * share that database, so they run one at a time.
 */
export default defineConfig({
  testDir: 'e2e/erp',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4174', trace: 'on-first-retry' },
  projects: [
    {
      name: 'erp-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    { name: 'erp-mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'pnpm --filter api db:e2e:erp && pnpm --filter api dev:e2e',
      url: 'http://localhost:8788/health',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      // The ERP built to talk to that API (production builds default to the real one).
      command:
        'VITE_API_URL=http://localhost:8788 pnpm --filter erp build && pnpm --filter erp exec vite preview --port 4174 --strictPort',
      url: 'http://localhost:4174',
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});
