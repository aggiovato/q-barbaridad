# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

pnpm monorepo, TypeScript everywhere, deployed entirely on Cloudflare.

- `apps/erp`: React + Vite, installable PWA, offline-first (IndexedDB via Dexie, outbox sync).
- `apps/store`: React Router v7 in framework mode (SSR/prerender on Workers): landing, catalog, cart.
- `apps/api`: Hono on Cloudflare Workers, D1 (SQLite, Drizzle ORM), R2 for product images.
- `packages/ui` (shared React design system and tokens), `packages/domain` (pure business rules),
  `packages/contracts` (Zod schemas shared by front and back), `packages/db` (Drizzle schema).
- Styling: Tailwind v4 generated from semantic design tokens, light and dark.
- React Router for a mostly static site is new to the owner: confirmed as an experiment.
- pnpm over npm workspaces was delegated (strict dependencies help enforce package boundaries).

## Users

- **Owner and one shop assistant** (at most two devices at once) run the ERP behind the counter of
  a small physical shop in Cuba. They record sales, change prices, add, pause and retire products,
  receive purchases, close the till and read how the business is doing. Both sign in; the ERP is
  admin-only.
- **Customers in Cuba** browse the public catalog, build a cart and place an order ahead of time.
  They receive an order number and pick the order up at the physical shop, where it is waiting.

## Product Purpose

Q'Barbaridad is the shop's whole system: the back office that keeps the accounts honest, and the
public window where neighbours see what there is and reserve it. Success: the owner knows, without
effort, what each product costs, what it sells for, the margin it leaves and what the day earned;
customers find a product, reserve it and collect it with their number.

It is the web successor of the Android app Caja Clara (`github.com/aggiovato/caja-clara`), whose
domain rules carry over.

## Positioning

Built for a Cuban corner shop's real conditions: it keeps working through power cuts and lost
connections, stays light on expensive mobile data, and speaks CUP. The catalog and the till share
one source of truth, so what a customer reserves is what the shop actually has.

## Operating Context

- Unreliable connectivity and power: every ERP task works offline and syncs when the connection
  returns. Data is costly, so pages and sync payloads stay small.
- The ERP is used on phone, tablet and desktop; every screen must be optimal on all three. The
  catalog is mostly visited from phones.
- Order flow: cart on the web → order number issued → customer walks to the shop → staff hand over
  the prepared order.
- Interface language: Spanish (Cuba).

## Capabilities and Constraints

- ERP: sales registration, product create/edit/pause/retire (never physically deleted), cost and
  sale-price changes with history, price evolution charts per product, purchases and stock,
  daily cash close (counted cash vs expected), dashboards: sales by day, cash balance, profitability.
  Dashboards must be as light as possible.
- Store: landing, catalog by category, product pages, cart, pre-order with an order number,
  WhatsApp contact.
- Money in integer cents (CUP only for now); sales keep a snapshot of cost and price.
- Undecided / later: other currencies and purchases from abroad, a printable ticket for an order,
  delivery as an extra. Do not design them in until confirmed.

## Brand Commitments

- Name: **Q'Barbaridad** (from the Cuban «¡qué barbaridad!»). Tagline: «De todo, cerca de ti.»
- Logo: the owner's vector set (Dec 2026; copies in `docs/brand/logo/`): a teal «Q» ring
  holding a shop awning and a basket of everyday goods, orange sun rays, the wordmark in a rounded
  script, the tagline in spaced capitals between orange ticks. Versions: primary (stacked, with the
  tagline), horizontal, symbol, micro (the bare «Q» for small sizes) and the app icon, each in
  colour, white (negativo) and one-colour.
- Logo colours (from the vector): teal `#1E8378`, deep teal ink `#1B5858`, orange `#EE7B30`
  (`#F47A20` on the symbol's awning), light orange `#F99754`, mint `#ADC3B9`, cream `#FEFBF7`. The Caja Clara palette (teal primary, warm neutrals, orange as
  the dark-mode alternative) and its typeface **Barlow** are the starting point to iterate from.
- Categories shown with the logo: Alimentos, Hogar, Papelería, Y mucho más.

## Evidence on Hand

- The logo vectors, and illustrated packshots in the logo's style for every demo product.
- No product photos, testimonials, address or WhatsApp number provided yet: never invent them;
  use clearly marked placeholders.

## Product Principles

1. Offline is the normal case, not an error state.
2. Every figure must be trustworthy: money is exact, history is never rewritten.
3. Light by default: the cheapest page and payload that does the job.
4. One brand, two rooms: the ERP and the store share one system and feel like the same shop.
5. Fast at the counter: a sale takes the fewest taps on a phone.

## Accessibility & Inclusion

WCAG 2.2 AA in both apps, light and dark. Usable at 320 px width and 200 % zoom, touch targets ≥ 44 px,
legible in bright daylight at the counter.
