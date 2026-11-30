import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

/**
 * E2E runs against the static export (`out/`), exactly what GitHub Pages serves.
 * Build first (`npm run build`), then `npm run test:e2e`. Built without a base path.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'reduced-motion', use: { ...devices['Desktop Chrome'], reducedMotion: 'reduce' } },
    { name: 'iphone', use: { ...devices['iPhone 14'] } },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      // Weekly only (see .github/workflows/weekly.yml).
      grep: process.env.RUN_FIREFOX ? undefined : /^$/,
    },
  ],
  webServer: {
    command: `npx serve out -l ${PORT} --no-clipboard`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
});
