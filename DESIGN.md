---
name: Q'Barbaridad
description: The neighbourhood shop's storefront, in the logo's teal and orange, that sells from the first screen.
colors:
  canvas: '#f3f5f4'
  surface: '#ffffff'
  mint-well: '#def0eb'
  deep-teal-chrome: '#1b5858'
  on-chrome: '#d5ece6'
  shop-teal: '#1e8378'
  shop-teal-hover: '#176b62'
  teal-tint: '#eef8f5'
  teal-text: '#176b62'
  awning-orange: '#ee7b30'
  awning-orange-hover: '#e26d22'
  orange-ink: '#3a1d08'
  orange-tint: '#fdebdc'
  orange-text: '#a84a10'
  orange-on-chrome: '#f99754'
  ink: '#154545'
  ink-strong: '#1b5858'
  ink-muted: '#4f6a66'
  ink-faint: '#5b706c'
  line: '#e3e9e6'
  line-control: '#738d86'
  focus: '#0f3232'
  success: '#2c7254'
  warning: '#8a5a00'
  danger: '#b53535'
typography:
  display:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.125rem, 1.4rem + 3vw, 3.5rem)'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.025em'
  headline:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.5rem, 1.2rem + 1.2vw, 2rem)'
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 700
    lineHeight: 1.625rem
  lead:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 400
    lineHeight: 1.625rem
  body:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5rem
  small:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.375rem
  label:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 700
    lineHeight: 1.25rem
    letterSpacing: '0.12em'
  wordmark:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.375rem'
    fontWeight: 700
    lineHeight: 1
  sticker-label:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.625rem'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '0.12em'
  sticker-figure:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.02em'
  sticker-figure-large:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.375rem'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.02em'
rounded:
  control: '12px'
  card: '14px'
  panel: '20px'
  full: '9999px'
spacing:
  card-inset: '10px'
  gutter-phone: '16px'
  gutter-tablet: '24px'
  gutter-desktop: '32px'
  column-gap: '24px'
  panel-inset: '24px'
  panel-inset-wide: '32px'
components:
  button-primary:
    backgroundColor: '{colors.shop-teal}'
    textColor: '{colors.surface}'
    rounded: '{rounded.control}'
    padding: '0 20px'
    height: '44px'
  button-primary-hover:
    backgroundColor: '{colors.shop-teal-hover}'
  button-promo:
    backgroundColor: '{colors.awning-orange}'
    textColor: '{colors.orange-ink}'
    rounded: '{rounded.control}'
    padding: '0 20px'
    height: '44px'
  button-promo-hover:
    backgroundColor: '{colors.awning-orange-hover}'
  button-outline:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-strong}'
    rounded: '{rounded.control}'
    padding: '0 20px'
    height: '44px'
  button-ghost:
    textColor: '{colors.teal-text}'
    rounded: '{rounded.control}'
    padding: '0 20px'
    height: '44px'
  button-ghost-hover:
    backgroundColor: '{colors.teal-tint}'
  button-chrome:
    textColor: '{colors.surface}'
    rounded: '{rounded.control}'
    padding: '0 20px'
    height: '44px'
  panel:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.panel}'
    padding: '24px'
  product-card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.card}'
    padding: '10px'
  product-well:
    backgroundColor: '{colors.mint-well}'
    rounded: '10px'
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-strong}'
    rounded: '{rounded.control}'
    padding: '0 16px'
    height: '48px'
  chip:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink-strong}'
    rounded: '{rounded.full}'
    padding: '0 16px'
    height: '44px'
  chip-selected:
    backgroundColor: '{colors.shop-teal}'
    textColor: '{colors.surface}'
  order-button:
    backgroundColor: '{colors.awning-orange}'
    textColor: '{colors.orange-ink}'
    rounded: '{rounded.control}'
    height: '44px'
  order-number:
    backgroundColor: '{colors.awning-orange}'
    textColor: '{colors.orange-ink}'
    typography: '{typography.display}'
    rounded: '{rounded.panel}'
    padding: '12px 32px'
  utility-bar:
    backgroundColor: '{colors.deep-teal-chrome}'
    textColor: '{colors.on-chrome}'
    height: '36px'
---

# Design System: Q'Barbaridad

## Overview

**Creative North Star: "El toldo del barrio" (the neighbourhood awning)**

The storefront is the shop's awning pulled down over a marketplace. The logo's scalloped teal
and orange awning runs under the header as the shop's front. Under it, the page works like the
online shops customers in Cuba already trust: categories always to hand, offers in the centre,
the basket always in view, and reserving in one step. The brand is in the inks, the awning, the
illustrated packshots and the striped circles carried over from Caja Clara, not in a poster hero.
The basket is the one authored moment: added products fly into it and it bumps to say «got it».

The page is dense but calm. A soft grey-green canvas holds white rounded sheets. Teal acts and
selects; orange sells and marks the order. Product art sits in mint wells. Barlow is used
throughout, with bold tabular prices. The first screen sells. The direction refuses the
one-page notebook («La Libreta», rejected by the owner because it did not read as a professional
marketplace) and the brand-poster hero.

**Key Characteristics:**

- Two inks with fixed jobs: teal acts and selects, orange sells and marks the order.
- White rounded panels on a grey-green canvas, lifted by a soft teal-tinted shadow.
- Flat illustrated packshots in mint wells, with an outline so white goods never melt into them.
- One 44 px control height for buttons, inputs, chips and steppers.
- Phone first: two-up grids, horizontal shelves, and a sticky bottom bar for the primary action.
- The store is light only for now (`data-theme="light"`); the ERP follows the system or the
  owner's choice, light or dark. Every role keeps a valid dark side.

## Colors

The palette is sampled from the logo: its teals and awning orange, on a cool grey-green ground.

### Primary

- **Shop Teal** (`shop-teal`): every action and selection. Primary buttons, «+» in steppers,
  selected chips, the search button, the active category. Hover deepens it to `shop-teal-hover`.
- **Deep Teal Chrome** (`deep-teal-chrome`): the shop's furniture. Utility bar, footer, the home
  banner, the order number page, toasts. Text on it is `on-chrome`, or white where it must be
  strongest.
- **Teal Tint** and **Teal Text** (`teal-tint`, `teal-text`): soft fills behind secondary teal
  actions («Añadir» at rest, info notes) and teal links on white.

### Secondary

- **Awning Orange** (`awning-orange`): offers and the order. The header's «Mi cesta», «Ver mi
  cesta», «Ver ofertas», the offer sticker, the count badge and the big order number. Text on it
  is always **Orange Ink** (`orange-ink`, 5.5:1), never white (2.8:1).
- **Orange Tint** and **Orange Text** (`orange-tint`, `orange-text`): savings pills, step
  numbers, text selection. On deep teal, orange text is `orange-on-chrome`.

### Neutral

- **Canvas** (`canvas`): the page ground, a cool grey-green, never pure white.
- **Surface** (`surface`): panels, cards, header.
- **Mint Well** (`mint-well`): the ground behind product art. It is deep enough to read as mint
  against the canvas.
- **Inks** (`ink-strong` > `ink` > `ink-muted` > `ink-faint`): headings and prices, body, captions
  and secondary text. Every ink is at least 4.5:1 on surface and canvas.
- **Lines** (`line`, `line-control`): dividers, and the edges of controls (at least 3:1).
- **Focus** (`focus`): the one focus ring, deep teal ink with a white halo. It flips to white on
  chrome.
- **States** (`success`, `warning`, `danger`): «Gratis», «Quedan 3», removing. Always paired with
  text.

### Named Rules

**The Two Inks Rule.** Teal acts, orange sells. A teal button never advertises an offer, and an
orange button never submits a form (reserving is teal).

**The Dark Ink on Orange Rule.** Text on filled orange is dark orange ink (`orange-ink`), never
white. The owner tried a deeper orange with white text and chose to keep this one.

**The No Raw Colour Rule.** App code uses semantic roles only. Hex values live in
`packages/ui/src/styles/tokens/` and nowhere else (enforced by `check:tokens`).

## Typography

**Display Font:** Barlow (with ui-sans-serif, system-ui)
**Body Font:** Barlow
**Label Font:** Barlow, bold, uppercase, tracked

**Character:** one grotesque family in four weights (400–700, latin subset only). It is narrow
enough for dense product grids, and its bold numerals read as price tags. Numbers are lining and
tabular wherever they line up.

### Hierarchy

- **Display**: the banner's promise and the order number. Bold, tight tracking.
- **Headline**: one `h1` per page (Mi cesta, product name, catalog title).
- **Title**: panel and shelf headings, totals.
- **Lead**: product units, sub-headlines and large prices on the product page.
- **Body**: product names in cards (semibold, two lines at most), descriptions, form text.
- **Small / Caption**: units, notes, help text, badges.
- **Label**: section captions in menus and the footer (CATEGORÍAS, TIENDA), uppercase with
  0.1–0.12em tracking.

- **Graphic figures**: type that belongs to a drawn object, not to the page. These are the
  wordmark in the header and the offer sticker's «Oferta» label and «-10%». The sticker's figure
  grows in steps with its card. They stay out of running text.

### Named Rules

**The Price Tag Rule.** Prices are bold, tabular and never wrap («1.200 CUP», compact when
whole). The list price sits beside the price, struck through in `ink-faint`, and says «Antes» to
screen readers.

## Layout

The layout is mobile first and works in three bands.

- **Phone (320–767 px):** one column with 16 px gutters. Search drops to its own row under the
  logo. Category chips scroll sideways. Product grids are two-up. Shelves scroll sideways with
  the next card peeking. A sticky bottom bar carries the basket or the buy action, clear of the
  home indicator.
- **Tablet (768–1279 px):** 24 px gutters. The search gains its category scope. Grids reach
  three or four columns by container width. The bottom bar stays until the side panel appears.
- **Desktop (≥ 1280 px):** three columns. The category menu and help on the left (15–17.5 rem).
  Content in the centre. «Tu cesta» on the right (20–23 rem), sticky, with its own scrolling line
  list. The header sits on the same three columns, so the search lines up with the products and
  «Mi cesta» with the panel.

Product grids use container queries, not the viewport. They run from two columns up to seven on
wide screens. A one-row shelf shows only as many cards as fit, so it never ends in a half-empty
row. Vertical rhythm is 24–32 px between blocks. Panels pad 24 px, opening to 32 px from `sm`.

## Elevation & Depth

Depth comes from layering: canvas, then white sheets, then pop-ups. Shadows are soft and tinted
with deep teal (`shade`), never grey-black.

### Shadow Vocabulary

- **Card** (`0 1px 2px shade, 0 8px 24px -16px shade`): every panel and product card at rest.
- **Pop** (`0 2px 6px shade, 0 24px 48px -20px shade`): card hover, the sticky bottom bars,
  toasts.
- **Art shadow** (`drop-shadow(0 0 0.6px art-edge) drop-shadow(0 3px 4px shade)`): packshots in
  wells. A hairline outline keeps white goods visible on mint. Small thumbnails keep the outline
  only.

### Named Rules

**The Lift on Intent Rule.** Cards lift (card → pop) only on hover or focus. The art scales 5% at
most, and with reduced motion it does not move.

## Shapes

The shapes are soft and rounded, and there are no sharp corners in the storefront.

- Panels use 20 px, cards 14 px, controls 12 px, and wells and thumbnails about 10 px. Chips, pills
  and badges are fully round.
- **The awning** is a scalloped band of teal and orange half-discs (32 px on phones, 48 px from
  `sm`), the shop's front under the header.
- **Caja Clara's striped circles** (45° stripes in the current colour) drift slowly behind the
  banner and the empty states. They are a brand texture, never a container.
- **The offer sticker** is a scalloped orange rosette with a dashed inner ring. It sits tilted
  −12° and straightens on hover.

## Components

### Buttons

The buttons are tactile and plain: one height, a press that shrinks them to 97%, no gradients.

- **Shape:** 12 px radius, 44 px tall (`lg` is 52 px), 20 px side padding, semibold.
- **Primary** (teal, white text): actions, reserving included.
- **Promo** (orange, dark ink): offers and the way into the basket.
- **Outline** (white, control-grey edge, turns teal on hover): secondary actions on white.
- **Ghost** (teal text, teal tint on hover): tertiary actions such as «Seguir comprando».
- **Chrome** (translucent light edge on deep teal, a faint light fill on hover): secondary
  actions on chrome, such as the banner's «Catálogo» and the order number's copy and share.
- **Rule:** pick a variant, never override one's colours with classes. Links styled as buttons use
  `buttonClass()`.

### Product card

The product card is the shop's shelf tag.

- A white card (14 px radius, 10 px inset, card shadow) holding:
  - a 4:3 mint well with the art;
  - two lines of name;
  - how it sells for loose goods («por lb»; packs carry their size in the name), with an amber
    «Quedan N» when stock is low (the API says how much is left only when it is six or fewer);
  - the price;
  - one 44 px action row.
- The whole card is clickable through the name link. The action sits above that link.
- Fixed rows keep every card in a row the same height.
- Sold-out cards grey the art and replace the action with «Agotado».
- A product the shop no longer sells online keeps its page: greyed art, a neutral «Ya no está
  disponible» badge, a line saying so and a primary link to its category, with the category's
  shelf below; no price, stock or buy controls.
- The action row is a slot. In the store it holds «Añadir», which becomes a stepper in the same
  box.

### Stepper

The stepper is a 44 px pill, made of «−» on a tint, the count, and «+» on teal. Its buttons are
named «Quitar uno de X» and «Añadir uno de X». At the stock limit «+» is disabled.

### Chips, select and search

- **Chips:** round, 44 px tall, with a control-grey edge. When selected they turn teal with white
  text and a check.
- **Select:** a branded listbox on pointer devices and the native picker on touch. It shows a
  muted prefix («Orden:», «En:»).
- **Search:** one 48 px frame with a 2 px teal border, holding the scope select, the field and a
  teal search button.

### Inputs

Inputs have a 48 px height, white fill, control-grey edge and 12 px radius. The edge turns teal
on focus and red on error. The label sits above, with an optional hint under it, and errors are
announced and tied to the field.

### Panels and empty states

- Every block of content sits on a **panel** (white, 20 px, card shadow, 24 or 32 px inset;
  `panelClass()`).
- An **empty state** is a centred panel with an optional illustration, the title, one or two
  sentences, and one primary way out.

### Order (signature)

- **«Mi cesta»** is the header's orange button, showing the count badge and the running total.
- **«Tu cesta»** is the desktop side panel: compact editable lines, «Recogida en tienda · Gratis»,
  the total and «Reservar pedido».
- On phones a **sticky bottom bar** shows the item count, the total and «Ver mi cesta». On the
  product page a buy bar takes its place.
- **The flight:** adding a product throws a copy of its art into the visible basket (620 ms), and
  the basket bumps when it lands. With reduced motion only a short fade acknowledges it.
- **The order number** is a huge display figure in dark orange ink on an orange plate. It is stamped
  in on the deep teal panel, with copy and share beside it.

### Toast

The toast is a deep teal pill above the bottom bar. It says «X añadido» only when no basket is on
screen, and «Quitaste X · Deshacer» after a removal. It never closes under the pointer or
keyboard focus. A removal made from the keyboard waits until it is closed.

## ERP (Gestión)

The back office wears the store's front, more quietly: it is a tool used all day behind the
counter, so the brand lives in the header, the awning, the inks and the panels, never in motion.
Packshots appear only where they say which product it is (the catalogue and its form), small,
on the mint well.

- **Mode:** Operate. Patterns the owner already knows from phone apps win over expression.
- **Theme:** follows the system; «Más» offers system, light or dark (`ThemeToggle`), kept on the
  device. Both sides of every role are in use.
- **Header:** the store's. The thin teal bar («Gestión de la tienda», who is signed in, linking
  to «Más»; not on phones), the white header with the logo and the sync status pill, and the
  awning as its edge (32 px stripes on phones, 48 px from 640 px).
- **Sections:** Vender, Productos, Pedidos, Caja, Más, in the order of a working day. From
  1280 px, a «Secciones» side panel shaped like the store's «Categorías»: 48 px rows, each icon
  on a mint disc, the current one on `accent-soft`; from 1024 to 1279 px the same panel as a
  72 px rail of icons (names for screen readers and as tooltips), so a landscape tablet gives its
  width to the work. Below 1024 px, a bottom tab bar (72 px items, the current one teal with a
  mint pill behind its icon) above the safe area.
- **Screens** open with a page header (heading-sized title, one muted line) and hold their
  content in **titled panels** (`Panel`: the title over a hairline, as the store's «Tu cesta»).
  A section not built yet is an `EmptyState` with its icon on a mint disc and «En preparación».
- **Sync status** is always on screen: a pill with the phase's icon on a tinted disc and words
  («Al día · a las 10:42», «Sin conexión · 2 cambios por enviar»; on phones «Al día» or «2 por
  enviar»), a polite live region. The icon spins only while syncing, and not with reduced motion.
  Never colour alone.
- **Vender** is the store's catalog and «Tu cesta» turned round, built for the counter. The
  search row leads and stays at the top while the tiles scroll under it (the page heading is for
  screen readers only): the store's `SearchField` (2 px teal edge, one focus ring, a clear
  button while there is text; Enter adds a single result or the product whose code was typed,
  and «/» focuses it) with «Hoy» beside it, an outline link to today's sales that spells out
  the count and total where the column is wide. From 768 px the sale sits beside the products in
  the «Venta» panel, as tall as the screen allows so «Cobrar» is in view when it opens: its
  header holds the article count and «Vaciar», away from «Cobrar»; its lines scroll inside. On
  phones the sale is a bar in the action teal above the sections (it must stand out from the
  tiles in dark, where the chrome is the canvas), opening a bottom sheet whose lines scroll
  while the total and «Cobrar» stay pinned. Empty, the search shows the best sellers, ranked by
  the server once a day so the tiles never move during the day, sold-out ones last. Product
  tiles are white cards that lift on intent, even within each row: the name at the top; at the
  foot the unit for loose goods («Por lb») and the stock in warning words when little or nothing
  is left («Queda 1 u», «Agotado», on its own line on a narrow tile), then the price in bold
  tabular, always on the bottom line, the list price struck beside or above it; an offer adds
  the store's sticker in the corner, out of the flow, and the foot is never shorter than it. A
  sold-out tile is dimmed but still adds, with a notice. A teal ring and count mark what is
  already on the sale. Line controls are 44 px: the stepper and the shared `RemoveButton`, as in
  the store's «Tu cesta». Taking a line off or emptying the sale shows a notice with «Deshacer»
  (inverted ink, so it reads in both themes; it waits while the pointer or focus is on it).
  Loose goods ask their quantity in a dialog with quick amounts and the amount priced live.
  Charging is a sheet on phones: the total at display size, «Recibido» focused (Enter confirms)
  with quick amounts (exact, the next round notes) and the change in a mint well (warning tint
  when money is missing), then a success disc with what was charged and the change. «Ventas de
  hoy» lists the day's sales in one panel; a voided sale is struck through with its reason.
- **Productos** is the catalogue the store reads, and the owner's numbers. The search row leads
  (the shared `SearchField`: name, barcode or link; «/» focuses it), then the filters, kept in
  the URL: the «Pocas existencias» chip first, then two selects («Estado», «Dónde»), in one row
  that scrolls sideways on phones (no scrollbar) so the list starts high; on phones the page
  line is for screen readers and the add button reads «Nuevo» beside the title. Rows carry the
  art on a 48 px mint well, the name with its state badges («Pausado», «Retirado», «Solo
  mostrador», «Por enviar» while a change is unsent, «No se guardó» in danger when the server
  refused it), the category and barcode muted; then the price (the offer in promo ink over the
  struck list price), for the owner the margin (warning ink under the shop's minimum, danger
  below cost), and what can still be sold in the counter's words («Quedan 3 u», «Agotado»), with
  what online orders hold under it and «Recontar» below zero. A list on phones, a table from
  768 px with tight numeric columns; for the owner the whole row opens the product, for the
  assistant the list only informs. The product's own screen leads with the numbers when editing:
  «Precio» (the last cost as a plain fact, price and offer with the margin worked out as typed)
  and, beside it, «Existencias» (available, on the shelf, reserved); then «Producto» (name, the
  store link as one muted line, fixed with a lock once created, «Cambiar» while creating;
  category chosen on purpose, unit, barcode, description), «Imagen» (the art at 96 px and
  «Cambiar ilustración»), «Tienda en línea» («Se vende en línea», and a folded «Cómo puede
  verse en buscadores») and «Estado» (pause, resume, retire with a danger-outlined confirmation
  whose «Cancelar» takes the focus, reactivate; they apply at once and their notice offers
  «Deshacer»). The save bar stays above the tab bar on phones, says «Cambios sin guardar» or
  «Revisa N datos», and its labels shorten to «Guardar», «Crear» on phones. Errors name the fix
  and the first takes the focus; a save confirms with a notice on the list. A price or offer
  under the cost or the shop's minimum margin is not an error: saving asks «¿Guardar con este
  precio?», naming each one, with «Revisar el precio» focused and «Guardar igualmente». The gallery is a
  sheet with one tab per group (the store's categories) and named illustrations on mint wells; a
  tap picks and closes, and «Usar la de la categoría» goes back to the category's art.
- **Notices** are one shared toast (`Notice`): inverted ink, «Deshacer» when the action can be
  taken back, held while pointer or focus is on it, lifted above any bottom bar the screen has.
- **Dialogs** are the native `<dialog>` on a 20 px panel with a hairline header and a close
  button; on phones a sheet rises from the bottom. Quick choices are pill chips (44 px, teal
  when chosen).
- **Sign-in:** the store's white header with the logo centred and the awning, then one panel:
  «Entrar», username and password, one large primary button. Errors sit above the button on
  `danger-soft`, naming the cause and the way out. On phones the panel sits at the top, clear of
  the keyboard.

## Do's and Don'ts

### Do:

- **Do** use teal for every action and selection, and orange only for offers and the order.
- **Do** put dark orange ink (`orange-ink`) on filled orange, never white.
- **Do** keep every interactive control at least 44 px tall (`h-control`), including chips and
  stepper buttons.
- **Do** set product art in a mint well with the art shadow (or the edge alone at thumbnail
  size).
- **Do** give every count and price tabular numerals, and send counts through `plural()`.
- **Do** keep facts the owner has not supplied as «por confirmar», never invented.
- **Do** respect reduced motion. Every entrance has a fade fallback, and decoration stops.

### Don't:

- **Don't** write a hex, `rgb()` or palette variable outside `packages/ui/src/styles/`.
- **Don't** use orange for focus. Use the deep teal ring with its halo.
- **Don't** override a button variant's colours with classes. Add or pick a variant.
- **Don't** build a brand-poster hero or a one-page notebook layout. The storefront sells from the
  first screen.
- **Don't** add dark mode to the store until the owner reviews it (`data-theme="light"`).
