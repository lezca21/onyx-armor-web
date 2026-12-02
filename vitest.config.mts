import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/unit/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/unit/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Framework wiring (routes, i18n config, composition root) is covered by Playwright on the export.
      exclude: [
        'src/app/**',
        'src/i18n/**',
        'src/infrastructure/container.ts',
        // Async server sections of the home page: covered by Playwright (tests/e2e/home.spec.ts).
        'src/features/home/{hero,manifesto,professions-editorial,vest-stage,numbers,verify-nij,featured,factory,closing}.tsx',
        'src/features/product/product-detail.tsx',
        'src/features/catalog/{profession-hero,carrier-rows,level-guide}.tsx',
        // Server-rendered information pages and the search index builder (Playwright covers them).
        'src/features/info/**',
        'src/features/search/search-index.ts',
        'src/components/ui/page-intro.tsx',
        '**/webgl/**',
        '**/*.test.*',
        'src/**/*.d.ts',
      ],
      thresholds: {
        lines: 80,
        branches: 75,
        functions: 80,
        statements: 80,
        // Pure domain rules carry legal weight (NIJ claims, filters): fully covered.
        'src/domain/**': { lines: 100, branches: 100, functions: 100, statements: 100 },
      },
    },
  },
});
