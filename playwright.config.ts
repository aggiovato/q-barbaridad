import { defineConfig, devices } from '@playwright/test';

// E2E against the store's production build served by Vite preview on the Workers runtime.
export default defineConfig({
  testDir: 'e2e',
  // The ERP's e2e have their own config (playwright.erp.config.ts) and servers.
  testIgnore: 'erp/**',
  fullyParallel: true,
  // In CI a stray `test.only` fails the run, and one retry records the trace of a flaky failure.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // The store's build with the API beside it (an auxiliary worker), on a fresh database holding
  // the demo catalogue: every run sees the same shop.
  webServer: {
    command:
      'pnpm --filter api db:e2e && QB_STATE=.wrangler/e2e-state pnpm --filter store exec vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
