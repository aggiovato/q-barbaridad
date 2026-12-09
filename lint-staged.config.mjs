/**
 * Pre-commit checks on staged files only (run by `.husky/pre-commit`). The whole project is still
 * checked by `task check`.
 */
export default {
  '*.{ts,tsx,js,mjs,css,json,md,yml,yaml}': 'prettier --write --ignore-unknown',
  '*.{ts,tsx,js,mjs}': 'oxlint --deny-warnings',
  // App code stays on semantic tokens.
  '{apps,packages}/**/*.{ts,tsx,css}': () => 'node scripts/check-tokens.mjs',
};
