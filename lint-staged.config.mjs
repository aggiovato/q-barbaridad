/**
 * Pre-commit checks on staged files only (run by `.husky/pre-commit`). The whole project is still
 * checked by `task check`. ESLint joins here once it is set up.
 */
export default {
  '*.{ts,tsx,js,mjs,css,json,md,yml,yaml}': 'prettier --write --ignore-unknown',
  // App code stays on semantic tokens.
  '{apps,packages}/**/*.{ts,tsx,css}': () => 'node scripts/check-tokens.mjs',
};
