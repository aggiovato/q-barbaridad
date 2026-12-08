---
paths:
  - 'apps/erp/**'
  - 'apps/api/**'
  - 'packages/contracts/**'
  - 'packages/db/**'
---

# Offline-first and sync

Offline is the normal case (power cuts, costly data). Every ERP task works without a connection.

- **Local truth:** IndexedDB through Dexie. Components read with `useLiveQuery`; writes go to Dexie
  and, in the same transaction, to the **outbox** table. Never call the API from a component.
- **IDs:** UUIDv7 generated on the client.
- **Push:** the outbox is sent in batches to `POST /sync/push`; every operation carries its own id,
  so resending is harmless (idempotent on the server).
- **Pull:** `GET /sync/pull?since=<cursor>`; rows carry `updated_at`/`version` and soft delete
  (`deleted_at`).
- **Conflicts:** master data (product name, price) is last-writer-wins per field; stock and cash are
  **append-only movements**, so concurrent sales on two devices add up and nothing is lost.
- **When:** on `online`, on returning to the app (`visibilitychange`) and on a timer. Do not rely on
  the Background Sync API (no Safari/Firefox support).
- **Status is visible:** the shell shows pending changes and last sync in an `aria-live` region.
- **PWA:** `vite-plugin-pwa` with `registerType: 'prompt'`; an update is offered, never forced while
  the outbox has pending operations. Assets are precached; payloads stay small.
