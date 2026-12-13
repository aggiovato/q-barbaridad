# Q'Barbaridad

The shop system of Q'Barbaridad, a small physical shop in Cuba: an offline-first ERP (PWA) for the
owner and one assistant, and a public store (landing, catalog, cart, pre-order with an order
number, WhatsApp contact). Web successor of the Android app Caja Clara
(`github.com/aggiovato/caja-clara`), whose domain rules carry over. Everything runs on Cloudflare.

- Product truth: `PRODUCT.md` (impeccable). Visual system: `DESIGN.md` (impeccable `document`,
  written from the built UI; regenerate it after a visual change). The store home's direction
  contract: `apps/store/.impeccable/surfaces/app-routes-home-tsx.md` («La Libreta»). Read both
  before changing store UI; neither goes into source or the bundle.
- Language: everything versioned is English (code, comments, `.claude/`, commits). User-facing copy
  is Spanish (Cuba), `lang="es"`. Money is CUP only, in integer cents.
- Brand: the owner's logo vectors (local copies in `docs/brand/logo/`). `@qb/ui` serves the
  horizontal one through `Logo` (`packages/ui/src/brand/`, cropped); the apps' favicon is the
  micro «Q» and their app icons come from the PWA icon.

## Environment

- Node `24.22.3` (`.nvmrc`), pnpm 12 workspaces (`pnpm-workspace.yaml`), TypeScript 7, Task v3.
- `task setup` installs (and the git hooks), creates the local secrets and database; `task dev`
  starts everything. `task` alone lists every task.
- `docs/` is **local only** (gitignored): specs, brand references (`docs/brand/`), notes. Never
  commit it or copy long passages into versioned files; it may be missing in another clone.

## Commands

| Task                          | What it does                                                         |
| ----------------------------- | -------------------------------------------------------------------- |
| `task setup`                  | Install (+ hooks), local `PEPPER` in `.dev.vars`, local D1 migrated  |
| `task dev`                    | Store, ERP and API together, lines prefixed; migrates the local D1   |
| `task dev:seed`               | Demo catalogue, stock and two local ERP users in the local D1        |
| `task dev:store`              | Store on http://localhost:5173 (workerd), the API inside, local D1   |
| `task dev:erp`                | ERP dev server, http://localhost:5174                                |
| `task dev:api`                | API alone on http://localhost:8787 against the local D1              |
| `task preview:store` / `:erp` | Production build served locally (4173 / 4174; the ERP with its SW)   |
| `task fmt` / `task fmt-check` | Prettier write / check                                               |
| `task lint`                   | Oxlint (hooks, a11y), typecheck every package, token check           |
| `task unit` / `unit:watch`    | Vitest across the workspace                                          |
| `task coverage`               | Unit tests with coverage; report in `coverage/index.html`            |
| `task build`                  | Production build of every app                                        |
| `task e2e` (`:ui`, `:headed`) | Playwright on the store build, desktop + Pixel 7, with axe           |
| `task e2e:erp`                | Playwright on the ERP build + API on a fresh e2e D1, with axe        |
| `task shots`                  | Impeccable screenshots (desktop, tablet, phone) of the running store |
| `task check`                  | `fmt-check`, `lint`, `unit`, `e2e`, `e2e:erp` in CI order            |
| `task release:store` / `:erp` | Release PR of that app: `-- patch\|minor\|major` (see Git)           |

A change is not done until `task check` is green.

CI (`.github/workflows/`): `ci.yml` is the one entry. It works out which apps a change touches
(`scripts/affected.mjs`: an app's own files, a package it imports, or a root config) and calls only
their workflows (`store.yml`, `erp.yml`, `api.yml`); format, tokens, commit messages and the packages' tests
always run. Its final job, **CI**, is the single required check. Actions are pinned by SHA
(Dependabot moves them); the Playwright image tag follows the locked `@playwright/test`.
Delivery: once **CI** is green, `deploy-store.yml` publishes the tested store build to Cloudflare
Workers (`qb-store`): a `pr-N` preview on workers.dev linked in each PR, production on `main` at
https://qb-store.aggiovato.dev (custom domain in `apps/store/wrangler.jsonc`). Secrets:
`CLOUDFLARE_API_TOKEN` (account: Workers Scripts Edit, D1 Edit, Account Settings Read; zone
aggiovato.dev: Workers Routes Edit), `CLOUDFLARE_ACCOUNT_ID`, and `PORTFOLIO_TOKEN` (fine-grained,
`aggiovato/portfolio` only, Contents read and write: releases update the portfolio; without it
they skip that step with a notice). Hashed `/assets/*` are cached a year
(`apps/store/public/_headers`). The store is an installable PWA, light: `pwa/plugin.ts` writes
`manifest.webmanifest` and `sw.js` (from `pwa/service-worker.js`) into each build. Pages and
their data are network first (the copy kept on the phone only when the network fails or takes
over 6 s, with a «Sin conexión» notice dated by the root loader's `at`); code, styles and fonts
are kept from the first visit, art and photos as they are seen. Reserving needs a connection:
nothing is queued. While the catalog is a
demo the store is `noindex` (`INDEXABLE` in `apps/store/app/lib/shop.ts`).
The store reads its catalogue from the API through a service binding (`API` → `qb-api`): Worker
to Worker, answers kept a minute in the data centre's cache (`app/lib/api.server.ts`). Loaders
read it through `features/catalog/index.server.ts`, so the contracts' zod never reaches the
browser. In development and preview the Vite plugin runs the API beside the store (an auxiliary
worker) on the API's local D1 (`QB_STATE` overrides it); e2e get a fresh one holding the demo
catalogue (`pnpm --filter api db:e2e`). A change to `apps/api` runs the store's checks too, and
production deploys the store after the API.
Product photos live in the R2 bucket `qb-images` (binding `IMAGES`, created once by the owner:
`wrangler r2 bucket create qb-images`). The ERP makes each photo small on the device (256 and
512 px squares, WebP or JPEG), keeps it in Dexie (`photos`) and sends it after the outbox
(`PUT`/`DELETE /photos/products/:id/:photoId`, owner only, latest by its UUID v7 wins); the API
serves `/images/*` for a year, with CORS so the ERP's service worker keeps them offline. Their
addresses start at `PUBLIC_URL` (production's in `wrangler.jsonc`; `.dev.vars` and the e2e env
set the local ones).
The API (`qb-api`) deploys from `main` only (`deploy-api.yml`): pending D1 migrations first, then
the Worker on https://qb-api.aggiovato.dev, then `/health` must answer. No PR previews, since a
preview runs with production's bindings and database; PRs get a dry-run bundle instead. Because
migrations run before the new code, **a migration must keep the previous release working**: add
tables and columns; rename or drop only in a later release, once no code uses them. The `PEPPER`
secret lives in the Worker (set by the owner, never in CI). Locally, `apps/api/.dev.vars`
(gitignored, made by `task setup`) holds a local `PEPPER` and the ERP's localhost origins
(`ALLOWED_ORIGINS`; production's is the ERP's domain, in `apps/api/wrangler.jsonc`). The first
owner is created with `pnpm --filter api user:hash` (password on stdin), which prints the SQL to
run with `wrangler d1 execute DB --remote --file …`. Until the shop starts using the system, production
holds the demo catalogue (`pnpm --filter api db:seed:demo`, then that same command on
`.wrangler/seed-demo.sql`); its ids share a prefix (`apps/api/scripts/demo-catalog.mjs`) so it
can be cleaned out first.
The ERP (`qb-erp`) deploys from `main` only (`deploy-erp.yml`), after the API when both changed:
the PWA build CI checked, as static assets on https://qb-erp.aggiovato.dev (SPA fallback, no
Worker code). Same site as the API, so the session cookie reaches it. No PR previews (they would
use production's API); PRs get a dry run. `apps/erp/public/_headers`: shell and service worker
`no-cache` (updates reach devices), hashed assets a year, `noindex`, a strict CSP (no inline
script: the theme loads from `public/theme.js`).
`main` is protected: changes arrive by PR and merge only with **CI** green. Dependabot proposes
releases at least 7 days old and pnpm resolves none younger than a day (`minimumReleaseAge`);
squash-merge its PRs with a header-only message.

## Git

- Remote (to create) `git@github-aggiovato:aggiovato/q-barbaridad.git` (SSH alias for the
  **aggiovato** key); local identity `Aggiovato <144490504+aggiovato@users.noreply.github.com>` (GitHub's noreply address, so the public history carries no personal email), already set in this repo.
  Never use the global (work) identity.
- **One branch per phase or feature, from `main`** (`phase/<n>-<slug>`, `feat/<slug>`), merged
  through a PR so CI validates it. Never commit directly to `main`.
- Conventional Commits, **header only**: `type(scope): summary`, lowercase, imperative, no body,
  **no `Co-Authored-By` or any trailer**, at most 100 characters. Types: `feat`, `fix`, `refactor`,
  `test`, `docs`, `chore`, `ci`, `build`, `perf`. Scopes: `store`, `erp`, `api`, `ui`, `domain`,
  `contracts`, `db`, `deps`, `release`. Example: `feat(store): reserve an order from the catalog`.
  Enforced by the `commit-msg` hook (commitlint); `pre-commit` runs Prettier and the token check on
  staged files (lint-staged).
- PR descriptions record the commands run, real versions and measurements (widths and themes
  checked for UI). No attribution trailers in PRs either.
- **Releases, one per app** (the store and the ERP; the API ships with them, unversioned). Each
  has its SemVer in `apps/<app>/package.json` and its `apps/<app>/CHANGELOG.md`: notable changes
  go under its `## [Unreleased]` as they land (under both when both change). `task release:store
-- patch|minor|major` (or `release:erp`), from an up-to-date `main`, opens the release branch
  (`release/<app>-vX.Y.Z`, `chore(release): <app> vX.Y.Z`): the version bumped and «Unreleased»
  dated. Merging its PR is the release: after the app's production deploy, CI tags the commit
  `<app>-vX.Y.Z`, publishes the GitHub release with those notes (`release.yml`) and tells the
  portfolio (`aggiovato/portfolio`'s `project-release.yml`, with `portfolio/<app>.yml`), which
  updates that app's case study. Never push a tag by hand. The root `CHANGELOG.md` holds the
  history before the first app releases.
- **Commit or push only when asked.**

## Architecture (fixed)

```
apps/
  store/     React Router 8, framework mode, SSR on Workers: landing, catalog, cart, order
  erp/       React 19 + Vite + vite-plugin-pwa: offline-first back office (Dexie + outbox sync)
  api/       Hono on Workers, D1 via Drizzle, R2 for product photos
packages/
  ui/        @qb/ui: design tokens (CSS), Tailwind theme, shared React components
  domain/    @qb/domain: pure business rules (Money, margin, stock movements, cash close)
  contracts/ @qb/contracts: Zod schemas shared by apps and API (REST + sync)
  db/        @qb/db: Drizzle schema and D1 migrations (`pnpm --filter @qb/db generate`)
```

### Dependency direction

| Package / layer     | May import                                                 |
| ------------------- | ---------------------------------------------------------- |
| `@qb/domain`        | nothing (no React, DOM, Workers or I/O)                    |
| `@qb/contracts`     | `@qb/domain`, `zod`                                        |
| `@qb/db`            | `@qb/domain`, `drizzle-orm`                                |
| `@qb/ui`            | `react`, `lucide-react`; never an app, never domain logic  |
| `@qb/ui/vite`       | `vite`, Node: build tooling only (the shared packshot art) |
| `apps/api`          | `@qb/domain`, `@qb/contracts`, `@qb/db`                    |
| `apps/store`, `erp` | `@qb/ui`, `@qb/domain`, `@qb/contracts`; never each other  |

Packages are imported only through their `exports` entry (`@qb/ui/components`,
`@qb/ui/styles.css`, `@qb/domain`), never by deep path.

### Inside an app (feature-first)

```
app/ (store) | src/ (erp)
  root.tsx / app/        document, providers, router, app shell
  routes/                thin route modules: meta, loader/action, compose features (store)
  db/                    Dexie: the device's copy of the shop, the outbox and meta (erp)
  features/<feature>/    index.ts (public API), components/, hooks/, actions/, api/, data/,
                         <feature>-store.ts
  components/            app-wide pieces used by 2+ features or routes (layout/, home/)
  lib/                   app-wide helpers with no feature knowledge (page-title, phone, shop
                         facts, stored-list; the ERP's API client and device id)
```

- Each feature exposes its public API in `features/<f>/index.ts`; everything outside the feature
  (routes, `components/`, other features) imports only from there, never a deep path. Shared
  needs move to `components/`, `lib/`, `@qb/ui` or `@qb/domain`.
- Features depend in one direction, no cycles. Store: `order` → `catalog` (a product is what gets
  ordered); the catalog knows nothing of the order, and a card's add control comes in as a slot
  (`action={AddToOrder}`, composed by the route). ERP features: `sales`, `products`, `purchases`,
  `stock`, `cash`, `stats`, `settings`, `auth`, `sync`. In the ERP, `hooks/` read Dexie
  (`useLiveQuery`), `actions/` write Dexie and queue the command (`recordCommand`) in one
  transaction, and only `auth` and `sync` have an `api/`. `auth` and `sync` never import each
  other; `app/` wires them.
- Pieces both apps use (`TextField`, `EmptyState` with its way out as a slot, `plural`) live in
  `@qb/ui`; `uuidv7` lives in `@qb/contracts` beside the `Id` it makes.
- Business rules live in `@qb/domain`, not in components. Components render and dispatch.
  Each domain module keeps its types and value lists in `<module>.types.ts` and only its rules in
  `<module>.ts` (pure functions: no interfaces or implementations to swap).

### Inside the API (`apps/api/src`)

```
index.ts                     Worker entry: fetch → app, scheduled → cron housekeeping
app.ts                       Hono app: secure headers, CORS + CSRF for the ERP, routes, errors
services.ts                  composition root: the one place that picks implementations
features/<feature>/
  <f>.controller.ts          HTTP only: parse with the contract, call the service, status, headers
  <f>.service.ts             the service's interface and its dependencies (what it needs)
  <f>.service.impl.ts        the use cases; never sees HTTP, throws `AppError` by code
  <f>.repository.ts          the repository's interface, in the feature's own types
  <f>.repository.d1.ts       its D1 implementation (Drizzle); no rules, only reads and writes
  <f>.types.ts               records, value types and named values (`as const` objects, not `enum`)
  <f>.constants.ts           limits, lifetimes, cache policies
  <f>.mappers.ts             records → contract responses, when there are several
  <f>.spec.ts                the feature's endpoints against a local D1 (`test/harness.ts`)
lib/                         errors and their status table, clock, crypto, db, rate limiter,
                             batch reads and guards
```

A feature with more than one use case names each file by it: `sync` has `push.*` and `pull.*`,
one controller, and `apply/` with one file of command appliers per area. Never name a module
`*.sql.ts`: Wrangler loads an import ending in `.sql` as a text module.

D1 has no interactive transactions. A use case reads in one or two batches (`readBatch`; a batch
counts as one of the 50 queries a free-plan request may make), decides in memory, and writes in
one batch whose conditional updates are followed by `abortUnlessChanged`: if something changed
since it was read, nothing is written and the use case reads again.

Controllers and the cron get services from `services(env)` and see only their interfaces; a
service depends on repository interfaces, never on D1. A new storage (Dexie in the ERP, another
database) is a new `*.repository.<tech>.ts` and one line in the composition root.

- Create a folder only with its first file; split a folder when it stops being easy to scan.
- Tokens are enforced by `scripts/check-tokens.mjs`; import boundaries are still to automate (see
  `quality`).

### Non-negotiables (from Caja Clara)

Money in integer cents (`Cents`), never floats. Sales keep a snapshot of cost and price. Products
are never physically deleted (pause / retire). Stock and cash change only through movements.

## Rules (`.claude/rules/`)

| Rule                | Scope                        | Purpose                                          |
| ------------------- | ---------------------------- | ------------------------------------------------ |
| `coding-guidelines` | always                       | Simplicity, surgical changes, TS strict, done    |
| `react`             | `apps/**`, `packages/ui/**`  | React 19 conventions, state, data, skills to use |
| `design-tokens`     | styles, components           | Token layers, semantic contract, no raw colours  |
| `responsive`        | `apps/**`, `packages/ui/**`  | Phone, tablet, desktop for both apps; checks     |
| `accessibility`     | `apps/**`, `packages/ui/**`  | WCAG 2.2 AA                                      |
| `offline-sync`      | `apps/erp/**`, `apps/api/**` | Offline-first, outbox, conflicts, PWA updates    |
| `quality`           | everything                   | Tests per layer, lint, budgets                   |

## Skills

`react-best-practices`, `composition-patterns`, `react-view-transitions` (Vercel, pinned) and
`react-router` (from Cloudflare's template). Origins in `.claude/sources.md`. UI work also uses
`impeccable` (always) and `frontend-design`.

## Definition of done

Works on phone (320–430), tablet (768–1024) and desktop (≥1280) in light and dark; keyboard and
screen-reader names checked; `pnpm typecheck` and `pnpm build` pass; for UI, impeccable's detector
is clean and the change was looked at in screenshots at those widths.
