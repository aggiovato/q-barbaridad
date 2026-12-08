# Coding guidelines

Adapted from the portfolio and super3t rules. Always apply.

1. **Think first.** State assumptions; if a request has two readings, present them and recommend
   one. Product decisions come from `PRODUCT.md`; say so when a request contradicts it.
2. **Simplest solution.** Do only what was asked. No abstraction or option for one use. Check
   native APIs (`Intl`, `URL`, array methods) and `@qb/domain` before writing a helper. A new
   dependency is a decision to surface, not to make silently.
3. **Surgical changes.** Touch only what the task needs; mention unrelated problems, do not fix them
   in the same change.
4. **Verifiable goals.** A bug fix reproduces first (ideally a test). A UI change is looked at on
   phone, tablet and desktop, light and dark.
5. **Investigate before changing.** Read the file and how the codebase solves the same problem.
   Verify library APIs against the installed version (`node_modules/<pkg>/docs`, types), not memory.
6. **One change, one purpose.** No mixing features, refactors and dependency bumps.
7. **Comments in English**, explaining why (constraints, invariants, quirks). Reusable components
   start with a short `/** … */` contract. No commented-out code.
8. **TypeScript strict.** Never `any` (use `unknown` + a guard); `as const` / `satisfies` for static
   data; literal unions for variants; no deprecated APIs.

Hard failures: `any` or `@ts-ignore` without a reason · user-visible copy duplicated across
features instead of shared from `lib/` · money as a float · a raw colour outside `packages/ui/src/styles/` · a feature
importing another feature's internals · an unrelated refactor inside a focused change.
