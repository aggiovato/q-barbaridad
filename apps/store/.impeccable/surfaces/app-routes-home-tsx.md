---
version: 1
slug: "app-routes-home-tsx"
primary_target: "app/routes/home.tsx"
related_targets: []
---

# Store (apps/store): home `/` and the whole storefront

Mode: Persuade (home), Operate (catalog, product, cart, reserve, order). Audience: customers in
Cuba on phones with costly data. Job: find products, build a cart, reserve it, get an order number
and collect it at the shop. Constraints: CUP only; prices, offers and photos are examples until the
API exists and are labelled; address and WhatsApp number pending (never invented). Light and dark.
Replaces «La Libreta» (rejected by the owner: one-page notebook did not read as a professional
marketplace).

## Direction contract

THESIS: A marketplace that sells from the first second: categories always at hand, offers in the
centre, the order always visible, reserve in one step. Refuses the brand-poster hero and the
one-page notebook; the store reads like the shops customers already trust, with Q'Barbaridad's inks.

OWN-WORLD: Soft grey-green canvas with white rounded cards (radius 14–20); teal ink for actions and
selection, orange for offers and the cart/order button; mint tints behind product art; flat
illustrated packshots in the logo's style; Barlow throughout, bold tabular prices. Dark: deep
teal-ink canvas with raised teal cards. Raised from «Toldo de marca» at the owner's request: the
logo's scalloped awning (teal and orange) runs under the header as the shop's front, and the main
banner is a deep teal block with a large teal disc holding the illustrated basket of goods; orange
stays for offers inside it.

STORY: The visitor searches or picks a category, adds from cards with one «+», watches «Tu pedido»
fill with a running total, reserves with name and phone, and gets a large order number to show at
the counter, which they can look up later.

FIRST VIEWPORT: Utility bar (reserve and collect, WhatsApp help, look up an order); header with logo,
search with category select and the orange order button (count · total). Desktop: three columns,
category menu left, offers banner over «Lo más pedido» centre, «Tu pedido» panel right with
«Reservar pedido». Mobile: header + search, category chips, banner, product grid two-up, sticky
order bar.

FORM: grounded candidate (safer re-roll, owner's pick «Ofertas del día», sketch
.impeccable/questions/sketches/c-ofertas-del-dia.html); seed:11808a2668530c11.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Pages

Home, catalog (`/catalogo`, `/catalogo/:categoria`, search and filters in the URL), product
(`/producto/:slug`), cart (`/carrito`), reserve (`/reservar`), order (`/pedido/:numero`, lookup at
`/pedido`).

## Open decisions

Customer data at reserve (name + phone proposed, no accounts); real photos; offers as a feature.
