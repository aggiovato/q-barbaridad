import { reactRouter } from '@react-router/dev/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { sharedArt } from '@qb/ui/vite';
import { defineConfig } from 'vite';
import { storePwa } from './pwa/plugin.ts';

export default defineConfig({
  plugins: [
    cloudflare({
      viteEnvironment: { name: 'ssr' },
      auxiliaryWorkers: [{ configPath: '../api/wrangler.jsonc' }],
      // The API's own local database (migrated and seeded by `task dev:seed`), shared with it;
      // e2e points QB_STATE at a throwaway copy of the demo catalogue (`pnpm --filter api db:e2e`).
      persistState: { path: process.env.QB_STATE ?? '../api/.wrangler/state' },
    }),
    tailwindcss(),
    reactRouter(),
    sharedArt(),
    storePwa(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
});
