import { defineConfig } from 'drizzle-kit';

// Generates the D1 migrations from the schema: `pnpm --filter @qb/db generate`. The API applies
// them with `wrangler d1 migrations apply`, which reads this same folder.
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/schema.ts',
  out: './migrations',
});
