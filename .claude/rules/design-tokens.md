---
paths:
  - 'packages/ui/**'
  - 'apps/**/*.css'
  - 'apps/**/*.tsx'
---

# Design tokens

Adapted from super3t. Three layers, so a change of look is a token edit, never a component rewrite.

| Layer          | File                                                      | Contents                                                        |
| -------------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| 1 · Primitives | `packages/ui/src/styles/tokens/palette.css`, `scales.css` | `--ref-*`: logo/Caja Clara colours, control size, motion        |
| 2 · Semantic   | `packages/ui/src/styles/tokens/semantic.css`              | Roles, light and dark in one `light-dark()` each. The contract. |
| 3 · Tailwind   | `packages/ui/src/styles/theme.css`                        | `@theme inline` exposing only the roles as utilities            |

- App code uses **semantic utilities only**: `bg-canvas`, `bg-surface`, `bg-well`, `bg-chrome`,
  `text-ink-muted`, `border-line`, `bg-accent`, `bg-promo`, `rounded-card`, `h-control`. Tailwind's default palette, fonts and
  radii are reset, so `bg-gray-100` does not exist.
- Never a hex, `rgb()`/`oklch()` or `--ref-*` outside `packages/ui/src/styles/`
  (`pnpm check:tokens`). A one-off arbitrary value must still be built from roles
  (`bg-[color-mix(in_oklab,var(--color-on-chrome)_8%,transparent)]`).
- Theme: `color-scheme` on `<html>`; `data-theme="light|dark"` forces one, otherwise the system
  decides. **The store is light only for now** (`data-theme="light"` in its root, no toggle). The
  ERP follows the system and offers `ThemeToggle` (system, light, dark) in «Más», so both sides
  of each role must stay valid.
- Focus: one ring everywhere, `--color-focus` (deep teal ink) with `--color-focus-halo`, flipped
  to white on `bg-chrome`. Composite controls use the `focus-ring` utility on the part that should
  carry it (`has-[a:focus-visible]:focus-ring`). Never orange (that is offers and the order) and
  never the accent teal (that is action and selection).
- Controls: `Select` and `ChipCheckbox` from `@qb/ui`, never a bare native `<select>` or checkbox;
  control borders use `line-control` (≥ 3:1).
- **One control** `--control` (44 px): buttons, selects, chips and steppers share it; it is
  also the minimum touch target. **Text fields** (`TextField`, `SearchField`, `TextArea`'s
  width) are a step taller, `--field` (48 px, `h-field`), and so is a button that sits beside a
  search in a screen's top bar (`buttonClass(…, 'bar')`), and a `Select` in a row of text
  fields (`variant="form"`). Nothing else picks its own height.
- Two inks: **teal** (`accent`) acts and selects, **orange** (`promo`) sells and marks the order
  (offers, the order button, the order number, low stock). On `chrome` use the `on-chrome*` and
  `promo-on-chrome` roles. Packshot art is WebP in `packages/ui/art/`, served by both apps through `@qb/ui/vite` (`ProductArt`), not drawn with tokens. States (`success`, `danger`, `warning`, `info`) belong mostly to the ERP.
- Name new tokens by role, not hue. Add a semantic token only when a role repeats or a theme could
  change it alone.

## Accessibility contract

`ink`, `ink-muted`, `ink-faint` ≥ 4.5:1 on `surface` and `canvas` in both themes; `on-accent` on
`accent`, `on-promo` on `promo`, `promo-text` and `accent-text` on `surface` ≥ 4.5:1; `focus` ≥ 3:1
and never equal to `accent`. Re-check when a value changes.
