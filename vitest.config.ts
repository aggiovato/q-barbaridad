import { defineConfig } from 'vitest/config';

// Unit tests across the workspace. Pure modules run in Node; a spec that renders React or needs
// the DOM opts into happy-dom with a `// @vitest-environment happy-dom` first line.
export default defineConfig({
  test: {
    include: [
      'packages/*/src/**/*.spec.{ts,tsx}',
      'apps/*/{app,src}/**/*.spec.{ts,tsx}',
      'scripts/**/*.spec.ts',
    ],
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    // `task coverage`: what the unit tests exercise, per app and package (V8's own counters).
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.{ts,tsx}', 'apps/*/{app,src}/**/*.{ts,tsx}'],
      exclude: [
        '**/*.spec.{ts,tsx}',
        '**/*.d.ts',
        '**/test/**',
        // Entry points and route modules are exercised by the e2e, not unit tests.
        'apps/*/src/main.tsx',
        'apps/store/app/routes/**',
        'apps/store/app/root.tsx',
        'apps/store/app/entry.*',
      ],
      reporter: ['text-summary', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
    },
  },
});
