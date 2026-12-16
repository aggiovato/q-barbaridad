# Changelog · ERP

The back office's releases (https://qb-erp.aggiovato.dev). Versions follow SemVer; a release is a
PR made by `task release:erp -- patch|minor|major`, and merging it deploys, tags `erp-vX.Y.Z`
and updates the portfolio. Changes before the first release are in the root `CHANGELOG.md`.

## [Unreleased]

### Added

- «Inicio», the screen after signing in: the day as one dark column (what the day has made,
  sales and, for the owner, the margin; «Vender» and «Pedidos · n»; whether everything is
  sent) with a slow wavy edge, beside «Por atender» (open store orders, products out or running
  out, unsent or refused changes), «Lo que más sale hoy» and «Ventas por hora». On the side
  panel; on phones the logo leads to it.
- The sign-in in two columns: the brand band with what the tool does and Caja Clara's circles,
  its wavy edge, and the form (a band over the form on phones).
- Moving between sections animates: the tab bar's pill slides to the new tab, the content
  slides in from its side, the icon pops; still under reduced motion. «Pedidos» shows how many
  store orders wait.

## [0.1.0] - 2026-12-14

### Added

- The first release of the ERP: an installable, offline-first PWA for the owner and the shop
  assistant, on phone, tablet and desktop, light and dark.
- Selling at the counter: a quick-sale grid led by the best sellers, a ticket, charging (exact,
  with change, or anyway when stock is short), today's sales and voiding a sale.
- Products: a list with search and filters; creating and editing in one order (illustration or
  photo first, prices with the margin they leave, the offer as a switch and a percent, stock),
  confirming a price under the shop's minimum margin; pausing, retiring and bringing back with
  «Deshacer». The ERP is the store's CMS: what is edited here is what the store shows.
- Photos taken or uploaded on the device, made small there and sent when online.
- Offline first: everything is recorded on the device and its outbox, synced when the
  connection returns; stock and cash move only by append-only movements, so two devices add up.
- Signing in with the owner's and the assistant's roles (the assistant reads the catalogue).
  «Pedidos» and «Caja» are in the navigation as «En preparación».
