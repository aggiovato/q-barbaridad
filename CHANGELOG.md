# Changelog

The apps are released on their own: the store's changes go in `apps/store/CHANGELOG.md` and the
ERP's in `apps/erp/CHANGELOG.md` (`task release:store` / `release:erp`). This file keeps the
workspace's history before the first app releases.

## Before the first app releases (December 2026)

### Fixed

- ERP: «Productos» no longer scrolls sideways on phones (the screen bar's grid column grew to
  the filter row's width); the page under an open dialog (the gallery, «Cobrar», any other) no
  longer scrolls; the gallery's group tabs wrap instead of scrolling sideways.

### Changed

- Store: with nothing on offer, the highlight leads to the best sellers instead: the home
  banner's first button and the header's and footer's link say «Más vendidos» (and are gone
  when nothing has sold yet), and the empty «Ofertas de la semana» shelf is gone. The
  API sends each best seller's place (`rank`, null outside the top 12), so the catalogue gains
  the «Más vendidos» order (`?orden=vendidos`) and «Lo más pedido» shows them best first.
- ERP product form: one order creating and editing, the illustration first and always in the
  same place, prices and stock in one panel with the units inside narrow fields, the link and
  description under «Tienda en línea», and most helper text gone: about a third less to scroll on a
  phone (Pixel 7: 2.7 screens to 1.9 creating). The category art is the gallery's first tile. `TextField` takes a `suffix`, and
  `Select` a `form` variant as tall as the text fields beside it.
- Offers are a switch and a percent: «En oferta» plus «Descuento (%)», 1 to 90, whole. The
  offer price is worked out from the price (to the nearest whole peso: 10 % off 135 CUP is
  122 CUP) and follows it when the price changes; switching the offer off keeps the percent.
  Migration `0004_offer_percent` adds `offer_percent` and `offer_active` and turns each existing
  offer price into its percent; the stored offer price stays what the store, the till and the
  margins read. Devices still on the previous release may send an offer price: the API reads it
  as its percent. The ERP's device copy upgrades the same way, then pulls everything once.

### Added

- The store installs as an app (PWA): a manifest with the shop's icon, and a service worker
  built per deploy (`apps/store/pwa/`). Pages stay network first; when the connection fails, the
  pages already seen open from the phone with «Sin conexión» and the time of their prices. Code,
  styles and fonts are kept from the first visit (about 50 kB more than the page itself), art
  and photos as they are seen. Reserving waits for a connection (the button says so; the basket
  stays). «Instalar la app» in the footer where the browser offers it, how to on an iPhone.
- Product photos. In the ERP the owner takes or uploads one from «Imagen del producto» (the
  camera on a phone); it is made small on the device (256 and 512 px squares, WebP, JPEG from
  older Safari), shows at once, offline included, and is sent after the outbox. The API keeps
  them in R2 (`qb-images`, `PUT`/`DELETE /photos/products/:id/:photoId`, owner only; the latest
  change by its UUID v7 wins whatever order they arrive in, and replaced photos are deleted) and
  serves `/images/*` for a year with CORS; the ERP's service worker keeps the ones it has shown.
  The ERP's list and form and the store's cards and product page show the photo instead of the
  illustration, which stays as the fallback. `PUBLIC_URL` is the base of their addresses.

- ERP tests: e2e at last (`task e2e:erp`, in CI): a sale made offline that reaches the server
  when the connection returns, adding a product, the assistant's read-only view, the
  unsaved-changes guard, and axe with no sideways scroll on every screen in both themes, on
  desktop and Pixel 7, against the API on a fresh e2e database. Unit specs for the ERP's hooks,
  screens and dialogs (shared fixtures in `apps/erp/src/test/`), and coverage with
  `@vitest/coverage-v8` (`task coverage`): the ERP's lines went from 55 % to 89 % covered.
- The store reads the real catalogue from the API (service binding `API` → `qb-api`, cached a
  minute): categories and products edited in the ERP appear in the store. `GET /store/catalog`
  (categories, products with description, `left` only when little is, `popular` from the same
  best-seller ranking as the ERP) and `GET /store/products/:slug` (on sale or not). A product no
  longer on sale keeps its page with «Ya no está disponible», `noindex` and a way to its
  category; product pages carry the generated title, description and schema.org `Product`. Until
  there is a ranking the home's second shelf is «Del catálogo». E2E run the store with the API
  beside it on a fresh demo database. The store's static demo catalogue is gone.
- ERP «Productos», offline: the catalogue with search (name, barcode or slug) and filters kept in
  the URL; for the owner, creating and editing a product (slug suggested from the name and fixed
  once created, margin worked out as prices are typed, opening stock, the store's illustration
  from a gallery by category, visible in the store or counter-only, a search-result preview
  generated from the product) and pausing, retiring or reactivating it; the assistant reads
  prices and stock. Categories pull with their slug; the counter's search also matches slugs.
  `@qb/domain` writes a product's search title and description (`seoTitle`, `seoDescription`).
  After an impeccable critique: the owner's margin in the list, available stock in the
  counter's words with reservations, the price and stock first on a product's screen, notices
  with «Deshacer» shared with Vender, refused changes shown, a required category, a `danger`
  button variant.
- Products carry their store address and illustration through sync: `product.create` takes the
  slug the person chose (refused as `slug_taken` if another product has it; made from the name
  when absent), a slug never changes afterwards, and `artKey` is an editable field. Pull sends
  both. `slugify`, `freeSlug` and `isSlug` move to `@qb/domain` so the ERP suggests the same slug.
- The packshot art lives once in `@qb/ui` and both apps serve it (`@qb/ui/vite`); the ERP
  precaches the small size so its product gallery works offline.
- `pnpm --filter api db:seed:demo`: the demo catalogue (categories, products, opening stock)
  for any database, production included, without users or settings; its rows share one id
  prefix so they can be removed before real use. The local seed builds on it.
- ERP in production at https://qb-erp.aggiovato.dev: deployed from `main` after CI (and after the
  API), static assets with an app-shell fallback, uncached shell and service worker so updates
  reach installed devices, `noindex` and a strict Content-Security-Policy; the API allows its
  origin.
- ERP «Vender», offline: search by name or code (accents ignored) and a grid of best sellers;
  packs added with a tap, loose goods by weight with quick amounts; the sale beside the products
  on tablets and in a bar and sheet on phones, kept on the device until charged; offer prices;
  stock warnings without blocking; cash charging with the change worked out from what the
  customer hands over; the sale, its stock and its command saved together and synced; today's
  sales with voiding by reason. `@qb/domain` reads typed amounts of money (`parseMoney`).
- Best sellers ranked by the server once a business day and brought by the pull (`ranked`,
  `topSellers`), so every device shows the same grid.
- The store and the ERP share the search field, now with a clear button, and the bin that removes
  a line; «Tu cesta» gains the bin and the compact stepper.
- «Vender» at the counter, after a design critique: «Cobrar» always in view (panel sized to the
  screen, the phone's sheet with its total pinned), «Vaciar» away from it and undoable, as is
  taking a line off; 44 px line controls; the phone's sale bar in the action teal; a sticky
  search row where Enter adds a typed code and «/» focuses it; «Hoy» beside it; sold-out tiles
  dimmed and last among the best sellers; counts in articles; «Queda 1 u»; the charge sheet
  focused on «Recibido» with Enter to confirm; the sections as an icon rail from 1024 to 1279 px
  and a taller tab bar.
- ERP base: sign-in with the key derived on the device, the session kept for offline starts, and
  sign-out that empties the device (refused while changes wait to be sent, as is signing in as
  someone else). The device's copy of the shop in IndexedDB (Dexie) with an outbox: commands are
  checked against the contract when recorded, pushed in order, then changes pulled from the
  cursor (a refused command is kept aside and the copy rebuilt from a snapshot); sync runs on
  start, reconnection, return to the app and every minute. The shell wears the store's header
  and awning: sections Vender, Productos, Pedidos, Caja and Más as a bottom tab bar on phones and
  tablets and a «Secciones» side panel from 1024 px, the sync status always visible, light or
  dark with a theme choice, and a new version offered but held while changes wait.
- Monorepo (pnpm): `apps/store` (React Router on Workers), `apps/erp` (Vite PWA), `@qb/ui`
  (tokens light/dark, Tailwind theme, shared components), `@qb/domain` (Money in cents).
- Multi-page store: home with offers banner and shelves, catalog by category with search, filters
  and sort in the URL, product page, cart, reserve form (name and Cuban mobile) and order page
  with a demo order number and lookup; category menu and «Tu pedido» panel on wide screens, sticky
  order bar on phones; the logo's awning under the header; light only for now.
- Store controls: branded `Select` (WAI-ARIA select-only combobox, native on touch) and filter
  chips (Ofertas, Disponibles); one deep-teal focus ring with a halo (white on dark teal).
- Store order: the cart survives reloads, focus follows the add control, removals can be undone,
  «Añadido» notice where the order panel is hidden, copy/share the order number and a list of
  this device's orders.
- Store on phones: a sticky buy bar on product pages, a sticky «Reservar pedido» bar on the
  basket, sideways-scrolling shelves (offers first) and a shorter banner.
- Store banner: the illustrated basket of goods on the logo's disc, with Caja Clara's striped and
  outlined circles (new `stripes` motif in `@qb/ui`); the basket lands, catches three products
  dropping in, the circles drift and the stage leans toward the mouse.
- Store motion: products fly into the basket and the basket swells; «Añadir» opens into the
  stepper, digits roll, new basket lines glow, bars rise from the bottom, buttons and chips press;
  pages swap with a short rise and the product art morphs from its card to the product page (and
  back). Reduced motion keeps only short fades.
- Store art: packshots as WebP (256/512 px, about 830 KB for all 83 files instead of 35 MB of
  PNG), lazy below the fold and high priority on the product page; a hairline that follows each
  silhouette and a soft shadow under it, so white and cream packshots stand out from the mint well
  (outline only at icon sizes).
- Store empty search: names the cause (search, category or filters), leads with the way out that
  finds something and says how many («Quitar filtros», «Buscar en todo el catálogo»), suggests
  words that always find products and shows «Lo más pedido» below.
- Store offers: a scalloped offer sticker (`OfferTag` in `@qb/ui`, the awning's scallops closed into
  a ring) that straightens on hover and is stamped on the product page; the saving is a pill.
- `@qb/ui` button variant `chrome`: the secondary action on deep teal (banner «Catálogo», copy and
  share the order number); its hover no longer turns light mint with white text.
- Store basket: a line just added slides in without the orange tint, which read as a stuck hover.
- Store wells: a deeper mint that reads against the grey canvas; the product page's art sits in a
  white frame like its info card.
- Store wording: the cart is «Mi cesta»; «pedido» is only the reservation. The confirmation says
  plainly that reservations are a demo until the shop takes online orders, and where and when to
  collect (shop facts still pending).

### Changed

- ERP, after an impeccable critique and a code review of the whole app (desktop and emulated
  phones): one grammar for every screen. A sticky `ScreenBar` (back, title or search, actions,
  filters) and one `BottomBar` (the sale, a form's save bar) replace per-screen headers and bars;
  the tab bar's height and the room above it are CSS variables. One `Notice` lives in the shell
  and inside an open dialog, so «Deshacer» works in the sale sheet. Dialogs are sheets on phones
  and open on their first field or safe answer; one `ConfirmDialog`, `Callout`, `IconDisc`,
  `ListSearch` and `EmptyState` everywhere. Products: the column labels stick, leaving a form
  with unsaved changes asks first (a data router now), save is off while nothing changed, the
  category error is on the select, «costo». Vender: the day's total beside «Hoy», a short sale
  is charged only by «Cobrar igualmente», voiding is confirmed by a notice, denser phone tiles.
  The 1024–1279 rail shows names; a skip link; shared helpers for search, prices, stock words,
  times and module stores. From 1280 px the products table gives the category its own column.
  Text fields and the controls beside them have their own height token, `--field` (48 px,
  `h-field`); every other control stays `--control` (44 px). `@qb/ui`: `ChoiceChip`, `TextArea`,
  `AwningEdge`, `MENU_HEADING_CLASS`, a `bar` button size, `Select` with `id`, `error` and typed options, words in `ThemeToggle`, round badges, a
  `shadow-bar` token.
- The shop's minimum margin is advice, not a rule that refuses: the ERP asks the owner to
  confirm a price or offer under it (or under the cost) and the API accepts what was confirmed,
  so clearance offers are possible. `assertMinMargin` becomes `isBelowMinMargin`.
- `TextField`, `EmptyState` (its way out now a slot) and `plural` move from the store to
  `@qb/ui`, and `uuidv7` from the API to `@qb/contracts`, for the ERP to share.
- Lint with Oxlint in `task lint`, CI and pre-commit: React hooks and React Compiler rules,
  jsx-a11y and imports, zero warnings (typescript-eslint cannot run on TypeScript 7).
- Store: «Reservar pedido» with an empty basket shows the same empty basket as the cart
  (`EmptyBasket`); prices, counts, the WhatsApp line and a line's art are each written once
  (`formatPrice`, `countItems`, `countProducts`, `WHATSAPP`, `LineArt`).
- The logo, favicons and app icons use one orange, `#EE7B30`; the symbol's awning was `#F47A20`.
- The API (`apps/api`, Hono on Workers, D1): ERP sign-in (PBKDF2 on the device, HMAC with a
  secret pepper on the server, HttpOnly session cookie, back-off after failed tries) and the
  store's endpoints: the catalogue, placing an order (numbered, its goods reserved atomically, the
  last unit to one order only, safe to resend) and looking it up with the link secret or the
  phone's last digits. A cron expires held orders and frees their goods. Tested against a local D1.
- API sync for the ERP: `POST /sync/push` applies a device's outbox in order (sales at the price
  charged, voids, purchases with averaged costs, stock counts and waste, products created and
  edited, the till's movements and counts, online orders collected as sales). A resent command
  gets its stored result; a refused one says why, for good; a push lands whole or not at all,
  and retries when another device wrote what it read. Stock and the till are rebuilt from their
  facts, so a count or a sale that syncs late lands where it happened; product edits merge field
  by field, the latest winning. `GET /sync/pull` brings a first snapshot, then what changed, a
  page at a time; costs, users and the till reach only the owner.
- `@qb/domain`: a till count is a timed fact like a stock count (the till holds the latest count
  plus what moved after it), so a sale made after a count is never lost from the day's close.
- `@qb/db`: the D1 schema in Drizzle (users and sessions, catalogue, stock and cash movements,
  sales, purchases, online orders, settings, sync log) with CHECKs that mirror the domain rules,
  and its first migrations, tested on SQLite. `@qb/contracts`: Zod schemas for sign-in, the
  store's catalogue and orders, and ERP sync commands and pulls. The domain exports its value
  lists, which both build on; stock counts become timed facts (stock is the latest count plus the
  movements after it), so a count synced late never undoes another device's sale.
- `@qb/domain` business rules for the API and the ERP, ported from Caja Clara and reworked for
  several devices offline: quantities in thousandths (packs and loose goods by lb, kg or l),
  margins in basis points, weighted average and last cost, product lifecycle with sold out read
  from stock, signed stock movements, sales with snapshots and voids, purchases, a running cash
  till with reasoned withdrawals, online order states with hold and delivery fees, the business
  day in Havana and the owner and assistant permissions.
- Order numbers are codes in order, `QB_0001AA` onwards: four digits, then a two-letter series
  (6 760 000 codes). The format lives in `@qb/domain` (`orderCode`, `nextOrderCode`,
  `normalizeOrderCode`) for the API to issue them later; the lookup accepts them in any case,
  with or without `QB` and separators.
- The owner's vector logo replaces the provisional one: horizontal logo in the store's header and
  footer (white on teal) and the ERP (white in its dark theme), the micro «Q» as the favicon, and
  the app icon for the ERP's install icons and both apps' `apple-touch-icon`.
- The store lives at https://qb-store.aggiovato.dev (PR previews stay on workers.dev); its hashed
  assets are cached for a year.
- The store deploys to Cloudflare Workers from CI: a preview per PR and production on `main`,
  always the build e2e tested, then checked live. It asks search engines not to index it while
  the catalog is a demo.
- Supply chain: Dependabot waits 7 days for a release, pnpm resolves none younger than a day,
  `@types/node` stays on the Node major in use, and commitlint skips the bot's commits.
- Store tests: unit tests for the catalog search, filters, sorting and rescue links, the basket
  store (stock limit, undo position, reservations), phone and plural helpers; component tests
  (Testing Library, happy-dom) for `Stepper`, `Select`, `ChipCheckbox`, `OfferTag`, `AddToOrder`,
  `StockBadge`, `OrderToast` timing, `Field`, `Price`, `NoResults`, `EmptyState` and
  `SearchForm`; new e2e flows for the product page, catalog 404s and rescues, sorting, Back,
  the «/» shortcut, phone search, basket totals across tabs, reservation and order lookup.
  `e2e/` is now typechecked.
- CI on GitHub Actions: one entry (`ci.yml`) that runs only the apps a change touches (their own
  files, a package they import or a root config), through `store.yml` and `erp.yml`; format,
  tokens, commit messages and the packages' tests always run; a final **CI** job is the single
  required check. First-load budgets per store route are now tested (JS ≤ 140 kB, CSS ≤ 15 kB
  gzip). Dependabot weekly, actions pinned by SHA.
- Store architecture: each feature exposes a public `index.ts`; `order` depends on `catalog` and
  never the other way round (the add controls moved to `order`; product cards take their action
  as a slot). The order store has no provider: slice hooks over `useSyncExternalStore`
  (`useLineQuantity`, `useOrderSummary`…), so a change to one line no longer re-renders every
  card. Saved carts and reservations are validated (`lib/stored-list`).
- Store components: `panelClass` (`@qb/ui`), `EmptyState`, `OrderTotals`, `LineSummary`,
  `BottomBar`; `plural()` and `pageTitle()`; offer discount as `discountPercent` in `@qb/domain`.
- `DESIGN.md` and its sidecar, documented from the built store.

### Fixed

- The ERP's new-product form had lost its «Existencias iniciales» field when it was split into
  panels (caught by the new e2e).
- ERP dialogs born open (keyed per opening) no longer close at once: the dialog's effect no
  longer closes it on cleanup, which React's strict mode runs on mount.
- On phones a list's filter row no longer widens the page: a hidden select label escaped it,
  so the browser zoomed out and the tab bar seemed to move.
- `TextField` keeps its label when given an `id`; a `ChipCheckbox` in a scrolling row no longer
  widens the page (the chip now contains its hidden input); the search's clear button is 44 px;
  the danger and success inks reach 4.5:1 on their tints (badges).
- API: the ERP's CORS preflight answered 500, so no browser could sign in; it answers 204.
- Hooks: `Stepper`'s direction is derived during render (no ref read in render), `Select` and
  `ThemeToggle` no longer set state in an effect, and «Añadido» cancels its pending frame.
- On phones the first product added did not fly into the basket: the basket bar mounts with it
  and was not there yet. The flight now waits a frame and aims where the bar comes to rest.
- The awning showed hairlines on phones (fractional pixel ratios): it is drawn without a pattern
  and each stripe is one shape.
- The order page formatted any 8-digit phone as a mobile; only Cuban mobiles are grouped now.
- Store: a failed reservation focuses the first field to fix; confirming no longer flashes «No
  hay nada que reservar»; a filter keeps the category of a scoped search; on phones the hidden
  category scope is no longer sent; the search field follows the URL; basket lines whose product
  left the catalog can still be changed and removed; the removal notice closes by itself after a
  mouse removal and waits after a keyboard one; a corrupt saved cart no longer breaks the store.
