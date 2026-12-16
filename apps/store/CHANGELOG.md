# Changelog · Tienda (store)

The public store's releases (https://qb-store.aggiovato.dev). Versions follow SemVer; a release is
a PR made by `task release:store -- patch|minor|major`, and merging it deploys, tags
`store-vX.Y.Z` and updates the portfolio. Changes before the first release are in the root
`CHANGELOG.md`.

## [Unreleased]

### Changed

- The footer rises from the page with the same slow wavy edge as the ERP's.

## [0.1.0] - 2026-12-14

### Added

- The first release of the public store, on the demo catalogue while the shop prepares the real
  one (`noindex` until then).
- Home: banner, «Ofertas de la semana» (only while there are offers), «Lo más pedido» (the best
  sellers, best first; «Del catálogo» until there are sales) and the categories. The banner's
  and menus' highlight leads to the offers, else the best sellers, else only to the catalogue.
- Catalogue: categories, search ignoring accents, filters («Ofertas», «Disponibles») and orders
  («Recomendados», «Más vendidos», price), all in the URL; a way out of an empty search.
- Product pages with their own photo or the shop's illustration, the offer as a discount, how
  much is left when little is, and a page «Ya no está disponible» for a product off sale; title,
  description and schema.org `Product` generated from the product's own fields.
- Basket and reservation: no account, a name and a Cuban mobile; an order number to collect and
  pay for the order at the shop, in CUP.
- Reads the catalogue edited in the ERP from the API through a service binding, kept a minute.
- Installable as an app (PWA): pages network first; pages already seen open without a
  connection, saying so and when their prices are from; reserving waits for a connection.
