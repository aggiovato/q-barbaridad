# ERP (Gestión)

The shop's back office: an installable, offline-first PWA for the owner and the assistant.
React 19, Vite, React Router (declarative), Dexie, `vite-plugin-pwa`.

```sh
task dev        # store, ERP (http://localhost:5174) and API together
task dev:seed   # demo catalogue and the two local users (see apps/api/scripts/seed-dev.mjs)
```

`VITE_API_URL` overrides the API's origin (by default the local one in development and
https://qb-api.aggiovato.dev in a build).

## Production

https://qb-erp.aggiovato.dev, published from `main` by `.github/workflows/deploy-erp.yml`: the
build CI checked, served by Cloudflare as static assets (`wrangler.jsonc`: every path that is not
a file answers `index.html`). `public/_headers` keeps the shell and `sw.js` uncached so an update
reaches installed devices (offered by the PWA, never forced), caches hashed assets a year, and
sets `noindex` and a strict Content-Security-Policy: scripts only from the app itself, network
only to itself and the API. `task preview:erp` serves the build locally; `pnpm exec wrangler dev`
in `apps/erp` serves it as Cloudflare does, headers included.

## Layout

```
src/
  main.tsx            reads the stored session, then renders
  app/                router, shell/ (header, side panel, tab bar, update prompt), screens/
  components/         pieces screens share (page header, titled panel)
  db/                 Dexie: the device's copy of the shop, the outbox, meta (session, cursor)
  lib/                API client, device id, page titles
  features/
    auth/             sign-in (PBKDF2 on the device), session store, sign-out
    sync/             outbox, push then pull, status store and component
    sales/            «Vender»: search, best sellers, the sale, charging, today's sales, voids
  test/               a fake API for specs
```

- Screens read Dexie with `useLiveQuery`; a write changes Dexie and queues its command
  (`recordCommand`) in one transaction. Only `api/` folders call the network.
- Shared client state is a feature store (`useSyncExternalStore`, no provider).
- `auth` and `sync` never import each other: `app/` wires them (sync runs while signed in; a
  refused session ends it).
- Signing out empties the device, so it is refused while changes wait to be sent. Signing in as
  someone else is refused while the previous person's changes wait.
