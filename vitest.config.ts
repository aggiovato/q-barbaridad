import { defineConfig } from 'vitest/config';

// Unit tests across the workspace. Pure modules run in Node; a spec that renders React or needs
// the DOM opts into happy-dom with a `// @vitest-environment happy-dom` first line.
export default defineConfig({
  test: {
    include: ['packages/*/src/**/*.spec.{ts,tsx}', 'apps/*/{app,src}/**/*.spec.{ts,tsx}'],
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
  },
});
