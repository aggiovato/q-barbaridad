---
paths:
  - 'apps/**'
  - 'packages/ui/**'
---

# Responsive

Both apps, the ERP included, must be optimal on phone, tablet and desktop. Mobile first.

- Widths to check every visible change: **320, 375/390, 768, 820, 1024, 1440**. No horizontal
  overflow at any of them (`scrollWidth === innerWidth`), light and dark.
- Breakpoints are Tailwind's defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280); prefer container
  queries (`@container`) for components that live in columns of varying width.
- Grid tracks that hold scrolling or long content use `minmax(0, 1fr)`; flex children that must
  shrink get `min-w-0`.
- Touch targets ≥ 44 px (`h-control`, `size-control`). Fixed bars respect
  `env(safe-area-inset-*)`.
- Phone patterns: one column, the primary action in a sticky bottom bar; tablet: two columns when
  the content earns it; desktop: categories · content · order panel (store) or sidebar + content (ERP).
- Usable at 200 % zoom. Text never truncates information without a way to see it whole.
- Verify with impeccable (`impeccable shot <url> --viewport 1440x900,820x1180,375x812`) and a dark
  capture; look at every image before calling it done.
