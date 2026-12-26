import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4329';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: 'npm run build:test && npm run preview -- --port 4329', url, reuseExistingServer: false },
});
