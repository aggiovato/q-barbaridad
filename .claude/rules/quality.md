# Quality

| Layer      | Tool                                     | Minimum                                              |
| ---------- | ---------------------------------------- | ---------------------------------------------------- |
| Domain     | Vitest (Node)                            | Every rule in `@qb/domain` and every regression      |
| Components | Vitest + Testing Library                 | Logic-bearing components: states, labels, keyboard   |
| API        | Vitest + a local D1 (`getPlatformProxy`) | Each endpoint; sync idempotency and conflicts        |
| E2E        | Playwright (Chromium desktop + Pixel 7)  | Order flow; ERP sale offline → online sync; axe a11y |

- ERP e2e (`task e2e:erp`, `playwright.erp.config.ts`, `e2e/erp/`) run the ERP's production
  build against the API on a fresh local database (`db:e2e:erp`: the demo catalogue and two e2e
  users, test values for that database only), one test at a time. Shared ERP spec fixtures live
  in `apps/erp/src/test/` (`fixtures.tsx`: rows, a seeded device copy, a data router).
- Coverage: `task coverage` (V8). Measure before and after a change to a module; a module with
  logic (a rule, a hook, an action, a component that decides something) has a spec. Entry points,
  the shell and routes are left to the e2e.

- API specs start the API on Miniflare's D1 with the migrations applied (`apps/api/src/test/`).
  `@cloudflare/vitest-pool-workers` would run them inside workerd, but it requires Vitest 4.
- Specs sit beside their module (`*.spec.ts(x)`). Node by default; a spec that renders or needs
  the DOM starts with `// @vitest-environment happy-dom`. happy-dom ignores a disabled
  `fieldset` (in `FormData` and `:disabled`) and counts script focus as `:focus-visible`: test
  those paths in Playwright. E2E share `e2e/helpers.ts`; `e2e/` is typechecked (`tsc -p e2e`).
- Query by role and accessible name; no fixed sleeps; no whole-page snapshots.
- Prettier (single quotes, trailing commas, width 100). Oxlint with zero warnings (`.oxlintrc.json`):
  React hooks and the React Compiler's rules (no refs read in render, no setState in an effect
  body), `jsx-a11y`, imports. Not ESLint: typescript-eslint needs TypeScript's JS API, gone in
  TypeScript 7; types are TypeScript's own job (`task typecheck`). A disable names its rule and
  says why. Boundaries for the dependency table in `CLAUDE.md` are still to set up.
- `pnpm check:tokens` rejects raw colours outside `packages/ui/src/styles/`.
- Budgets (store, per route, gzip): JS ≤ 140 kB first load, CSS ≤ 15 kB, fonts latin only; checked
  by `e2e/budgets.spec.ts` on the production build. React 19.3, react-dom and React Router 8 alone
  are about 108 kB, so the store's own code has about 30 kB (raised from 120 kB once measured, in
  December 2026: 134 kB). Measure before raising one.
