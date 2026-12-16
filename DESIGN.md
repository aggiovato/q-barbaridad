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
- Flat illustrated packshots in mint wells, with an outline so white goods never melt into them;
  a product with its own photo shows it instead, square and filling the well («Imagen
  ilustrativa» goes with the illustration).
- One 44 px control height for buttons, selects, chips and steppers (`h-control`); text fields
  are a step taller, 48 px (`h-field`), as is a button beside a search in a screen's top bar.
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
- **Inverse** (light fill, the band's teal as ink): the primary action on the deep teal, such as
  «Vender» in the ERP's day column.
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

Inputs have the field height, 48 px (`h-field`), white fill, control-grey edge and 12 px radius. The edge turns teal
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

### Offline and install

Without a connection a warning-soft rounded strip opens the page, under the awning: «Sin
conexión. Ves lo último que se cargó, con precios del 13 dic, 14:32; pueden haber cambiado.»
«Confirmar reserva» is disabled then, with its own strip saying a connection is needed and the
basket stays on the phone. The store installs as an app (`manifest.webmanifest`, the PWA icon),
offered quietly in the footer under the brand line: an outline «Instalar la app» on chrome
where the browser offers it, on an iPhone one line with the share icon («Compartir» →
«Añadir a pantalla de inicio»); nothing once installed, never a banner.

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
- **Theme:** follows the system; «Más» offers «Sistema · Claro · Oscuro» (`ThemeToggle`, words
  with their icons), kept on the device. Both sides of every role are in use.
- **Header:** the store's. The thin teal bar, 44 px («Gestión de la tienda», who is signed in,
  linking to «Más»; not on phones), the white header with the logo and the sync status pill,
  and the awning as its edge (`AwningEdge`: 32 px stripes on phones, 48 px from 640 px). A
  «Saltar al contenido» link is the first stop for the keyboard.
- **The wavy edge** (`WaveEdge`, shared with the store's footer): three layers of a slow wave
  in the brand band's teal (`band`: chrome in light, a step above the canvas in dark), each
  drifting along the edge at its own speed (30 to 64 s) and direction, so the contour keeps
  changing; still under reduced motion. Caja Clara's circles (outline and diagonal stripes)
  drift inside the band.
- **Sections:** Inicio, Vender, Productos, Pedidos, Caja, Más, in the order of a working day
  («Inicio» is on the side panel; on phones and tablets the logo leads to it and the tab bar
  keeps the other five). «Pedidos» carries how many store orders wait: an orange count. From
  1280 px, a «Secciones» side panel shaped like the store's «Categorías»: 48 px rows, each icon
  on a mint disc; the current row on `accent-soft` with its disc filled teal. From 1024 to
  1279 px the same panel narrows to a 96 px rail with each name under its icon, as the tab bar
  (touch shows no tooltips). Below 1024 px, a bottom tab bar (`--spacing-tab-bar`, 72 px; the
  current item teal with a mint pill behind its icon) above the safe area, shading upwards
  (`shadow-bar`). Moving between sections is one gesture (view transitions): the pill slides to
  the new tab, the content slides in from the side its tab lies on (fades from the side panel),
  the new icon gives a small pop; the bars stay still. Nothing moves under reduced motion.
- **Inicio:** the day as one dark column. On the band (with the wavy edge down its side from
  1024 px, under it below): the date, «Hoy llevas», the day's total in orange display figures,
  sales and (owner) margin, «Vender» (inverse) and «Pedidos · n» (chrome), and whether everything
  recorded is sent. Beside it, panels: «Por atender» (open orders with their number and when
  they expire or «Preparado», products out or running out, unsent or refused changes, each with
  the way to it), «Lo que más sale hoy» (four, with their art), «Ventas por hora» (one bar per
  open hour, the busiest teal, said as a sentence too).
- **One grammar for every screen.** The top is always the **screen bar** (`ScreenBar`), sticky
  on the canvas and the same height everywhere, so moving between tabs never moves the top:
  back first on sub-screens (an outline chevron named after the parent, its name shown from
  640 px), then the title, or the search on list screens (Vender, Productos: the heading stays
  for screen readers), then one or two 48 px actions («Hoy», «Nuevo»), and a second row for a
  list's filters. One muted line may follow it on wider screens. The bottom, when a screen
  needs one, is the **bottom bar** (`BottomBar`): a white panel with the pop shadow 12 px above
  the tab bar (the sale's in the action teal), sticking to the content's bottom from 1024 px;
  the shell makes room for it (`--bottom-bar`). Content sits in **titled panels** (`Panel`).
  Empty and not-yet states are one `EmptyState` with a 64 px mint icon disc (`IconDisc`) and a
  way out when there is one («Borrar la búsqueda», «Vender»); a section not built yet says «En
  preparación».
- **Sync status** is always on screen: a pill with the phase's icon on a tinted disc and words
  («Al día · a las 10:42», «Sin conexión · 2 cambios por enviar»; on phones «Al día» or «2 por
  enviar»), a polite live region. The icon spins only while syncing, and not with reduced motion.
  Never colour alone.
- **Vender** is the store's catalog and «Tu cesta» turned round, built for the counter. The
  screen bar holds the search (`ListSearch`: the store's `SearchField` with its magnifier, a
  clear button, «/» to reach it; Enter adds a single result or the product whose code was
  typed) and «Hoy», an outline link to today's sales that shows the day's total wherever the
  column has room. From 768 px the sale sits beside the products in
  the «Venta» panel, as tall as the screen allows so «Cobrar» is in view when it opens: its
  header holds the article count and «Vaciar», away from «Cobrar»; its lines scroll inside. On
  phones the sale is the screen's bottom bar, in the action teal (it must stand out from the
  tiles in dark, where the chrome is the canvas), opening a sheet whose header carries the
  count and «Vaciar», and whose lines scroll while the total and «Cobrar» stay pinned. Empty, the search shows the best sellers, ranked by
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
  Loose goods ask their quantity in a sheet, the amount field focused, with quick amounts and
  the amount priced live. Charging is a sheet: the total at display size, «Recibido» focused
  where there is a keyboard (on touch the quick amounts lead, so the keyboard never covers
  them), quick amounts (exact, the next round notes) and the change in a mint well; when money
  is missing the well turns warning («Faltan») and Enter no longer charges: only «Cobrar
  igualmente (faltan X)» does. Then a success disc with what was charged and the change.
  «Ventas de hoy» lists the day's sales under their count and total; voiding asks the reason
  (quick reasons to tap, a danger button) and a notice confirms it.
- **Productos** is the catalogue the store reads, and the owner's numbers. Its screen bar holds
  the search (`ListSearch`: name, barcode or link), «Nuevo producto» («Nuevo» on phones) and the
  filters, kept in the URL: the «Pocas existencias» chip first, then two selects («Estado»,
  «Dónde»), in one row that scrolls sideways on phones (no scrollbar). Rows carry the
  art on a 48 px mint well, the name with its state badges («Pausado», «Retirado», «Solo
  mostrador», «Por enviar» while a change is unsent, «No se guardó» in danger when the server
  refused it), the category and barcode muted; then the price (the offer in promo ink over the
  struck list price), for the owner the margin (warning ink under the shop's minimum, danger
  below cost), and what can still be sold in the counter's words («Quedan 3 u», «Agotado»), with
  what online orders hold under it and «Recontar» below zero. A list on phones, a table from
  768 px with tight numeric columns whose labels stick under the screen bar
  (`--screen-bar-h`); for the owner the whole row opens the product (and draws its focus ring),
  for the assistant the list only informs. The product's own screen has one order creating and editing, in two columns from 1024 px
  and one below: «Producto» (its illustration first, always in the same place, on an 80–96 px
  mint well that is itself the way to the gallery, «Cambiar» under it; beside it the name; then
  category, unit and barcode in one row of 48 px fields), «Precio y existencias» (cost, or the
  last cost as a plain fact, «costo» as Cuba says it; price; opening stock while creating, then
  the stock as facts under a hairline: available, on the shelf, in orders; the units inside the
  fields, «CUP», «%», «lb»; the margin worked out as typed under each price; the offer on the
  same grid: «En oferta» and, while on, «Descuento» in whole percent and «Queda en …» with its
  margin), then the side column: «Tienda en línea» (the «Se vende» switch in its header, the
  store link as one muted line fixed with a lock once created, «Cambiar» while creating, the
  description, a folded «Cómo puede verse en buscadores») and «Estado» (pause, resume, retire
  with a danger confirmation whose «Cancelar» takes the focus, reactivate; they apply at once
  and their notice offers «Deshacer»). Labels are one or two words; hints only where a mistake
  is likely. The save bar is the screen's bottom bar: «Sin cambios», «Cambios sin guardar» or
  «Revisa N datos», then «Volver» and «Guardar cambios» («Guardar» on phones), disabled while
  nothing changed. Leaving with changes unsaved (a tab, «Volver», the browser) asks «¿Descartar
  los cambios?», «Seguir editando» focused. Errors name the fix and the first takes the focus; a
  save confirms with a notice on the list. A price or offer
  under the cost or the shop's minimum margin is not an error: saving asks «¿Guardar con este
  precio?», naming each one, with «Revisar el precio» focused and «Guardar igualmente». The
  gallery is a sheet with one pill tab per group (the store's categories), wrapping onto a second
  line on narrow phones rather than scrolling sideways, and named illustrations on mint wells,
  the category's own art first in every group («La de «Aseo»»); a tap picks and closes. For a
  product it is «Imagen del producto»: above the groups, the photo (a 56 px thumbnail), «Hacer o
  subir una foto» (primary; «Cambiar la foto» once there is one, outline) which opens the camera
  on a phone, «Quitar la foto», and one muted line saying which shows. The photo fills the
  form's well and the list's 48 px one; the illustration sits inside its well.
- **Notices** are one toast for the app, mounted in the shell (`Notice`): inverted ink,
  «Deshacer» when the action can be taken back, held while pointer or focus is on it, floating
  above the tab bar and any bottom bar. While a dialog is open the dialog shows it at its top
  (a modal buries the page's), so undo works inside the sale sheet too.
- **Dialogs** are the native `<dialog>` on a 20 px panel with a hairline header (title, an
  optional aside, the close button); on phones a sheet rises from the bottom, for every dialog.
  While one is open the page under it stays still, and its own scroll never runs on into the
  page.
  Each opens on its first field or, for a question, on the safe answer (`data-autofocus`).
  Questions before a consequential act are one `ConfirmDialog` («Cancelar» focused, the act
  named, `danger` for retire and discard). Quick choices are `ChoiceChip` pills (44 px, teal with
  a tick when chosen). Messages inside a screen or dialog are one `Callout` (danger, warning or
  info tint, its words first, an action at the end).
- **Sign-in:** two columns from 1024 px: the band on the left with the white logo, «Gestión de la
  tienda» and three lines on what the tool does (no shop data: anyone with the link sees it),
  the circles drifting and the wavy edge down its side; the form on the light side. Below
  1024 px the band is a header with the wave under it. One panel: «Entrar», username and
  password, one large primary button. Errors sit above the button in a
  danger `Callout`, naming the cause and the way out. On phones the panel sits at the top, clear of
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
