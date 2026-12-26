import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4329';

// Unter Windows zeichnet die Grafikkarte, sonst rechnet der Prozessor alle Bilder und die 3D-Tests laufen in Zeitlimiten.
const grafik = process.platform === 'win32' ? ['--enable-gpu', '--use-angle=d3d11'] : [];

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: grafik } } }],
  webServer: { command: 'npm run build:test && npm run preview -- --port 4329', url, reuseExistingServer: false },
});
