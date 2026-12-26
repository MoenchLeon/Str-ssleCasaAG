import { defineConfig } from 'vitest/config';

// *.test.ts gehört zu Vitest, *.spec.ts zu Playwright.
export default defineConfig({ test: { include: ['tests/**/*.test.ts'] } });
