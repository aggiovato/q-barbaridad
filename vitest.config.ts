import { defineConfig } from 'vitest/config';

// Unit tests across the workspace: pure packages run in Node.
export default defineConfig({
  test: {
    include: ['packages/*/src/**/*.spec.ts', 'apps/*/{app,src}/**/*.spec.{ts,tsx}'],
    environment: 'node',
  },
});
