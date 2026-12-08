---
paths:
  - 'apps/**'
  - 'packages/ui/**'
---

# React

React 19.3, function components only. Load the skills for depth: `react-best-practices`
(performance; ignore its Next.js-only rules), `composition-patterns` (component APIs),
`react-router` (store routes, loaders, actions, meta), `react-view-transitions` (motion between
states).

- **Components:** one exported component per file, named like the file (`ProductLine.tsx`). Props
  as an exported `interface <Name>Props`; variants as literal unions, not boolean props (`variant="stamp"`, not
  `isStamp`). Compose with children before adding props.
- **State:** local `useState`/`useReducer` first. URL state (filters, search) lives in search
  params; server data in loaders. Shared client state is a feature store in
  `features/<f>/<f>-store.ts`: a module-level external store read with `useSyncExternalStore`
  through slice hooks (`useLineQuantity(slug)`, `useOrderSummary()`) and changed by plain action
  functions (`setQuantity`, `removeLine`). No provider, and a component re-renders only when its
  slice changes. Persisted lists use `lib/stored-list` (validated, stable snapshots). No global
  state library.
- **Effects:** only to sync with something outside React (storage, network, DOM APIs). Derive
  values during render; handle user actions in events.
- **Data (store):** server data comes from route `loader`s, mutations through `action`s and
  `<Form>`/`useFetcher`. No fetching in `useEffect`.
- **Data (erp):** reads from IndexedDB (Dexie `useLiveQuery`), writes go to Dexie and the outbox;
  never call the API directly from a component (see `offline-sync`).
- **Routes are thin:** a route module composes features and declares `meta`; logic lives in
  features and `@qb/domain`.
- **Styling:** Tailwind utilities from semantic tokens only (`design-tokens`). Shared visual
  primitives live in `@qb/ui`; app-specific composition stays in the app.
- **Accessibility built in:** `button` acts, `a` navigates; icon-only controls get an `aria-label`
  in Spanish naming the action and its object («Añadir uno de Arroz»).
- **Copy:** Spanish (Cuba), short, the shop's voice. Errors name the problem and the way out.
  Copy lives in the component or route that shows it; a phrase two features share moves to
  `lib/`. Counts go through `plural()`, page titles through `pageTitle()`.
- **Class names:** compose with `cn()` (never template strings); a panel is `panelClass()`, a
  link styled as a button `buttonClass()`, both from `@qb/ui`. Pick a variant rather than
  overriding one's colours.
