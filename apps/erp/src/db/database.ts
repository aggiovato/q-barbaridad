import { Dexie, type EntityTable, type Table } from 'dexie';
import { percentOf } from '@qb/domain';
import type {
  CashDayRow,
  CategoryRow,
  MetaEntry,
  MetaKey,
  MetaValue,
  OrderRow,
  OutboxEntry,
  ProductRow,
  RejectedCommand,
  SaleRow,
  UserRow,
} from './db.types';

/**
 * The ERP's local database (IndexedDB through Dexie): the device's copy of the shop, which every
 * screen reads, and the outbox of what it recorded and has yet to send. Offline is the normal
 * case, so this is the truth the app works from; sync keeps it in step with the server.
 *
 * Schema changes add a version with the new stores or indexes; Dexie upgrades the device's copy.
 */
export const db = new Dexie('qb-erp') as Dexie & {
  categories: EntityTable<CategoryRow, 'id'>;
  products: EntityTable<ProductRow, 'id'>;
  users: EntityTable<UserRow, 'id'>;
  orders: EntityTable<OrderRow, 'id'>;
  sales: EntityTable<SaleRow, 'id'>;
  cashDays: EntityTable<CashDayRow, 'day'>;
  outbox: Table<OutboxEntry, number>;
  rejected: EntityTable<RejectedCommand, 'id'>;
  meta: Table<MetaEntry, MetaKey>;
};

db.version(1).stores({
  categories: 'id, sort',
  products: 'id, name, categoryId, lifecycle',
  users: 'id',
  orders: 'id, status, createdAt',
  sales: 'id, day, soldAt',
  cashDays: 'day',
  outbox: '++seq',
  rejected: 'id, at',
  meta: 'key',
});

// Products and categories gained their slug and illustration: pull everything again once, so the
// rows already on the device carry them too.
db.version(2)
  .stores({})
  .upgrade((tx) => tx.table('meta').delete('cursor'));

// Offers became a percent. The rows on the device get the percent their offer price stands for
// at once (offline is normal, so the next pull may be days away), then a full pull brings the
// server's own.
db.version(3)
  .stores({})
  .upgrade(async (tx) => {
    await tx
      .table('products')
      .toCollection()
      .modify((row: ProductRow) => {
        const percent = row.offerPrice === null ? null : percentOf(row.price, row.offerPrice);
        row.offer = { active: percent !== null, percent };
      });
    await tx.table('meta').delete('cursor');
  });

/** The shop's tables: what a pull fills and signing out empties. */
export const shopTables = () => [
  db.categories,
  db.products,
  db.users,
  db.orders,
  db.sales,
  db.cashDays,
  db.rejected,
  db.meta,
];

export async function readMeta<K extends MetaKey>(key: K): Promise<MetaValue<K> | undefined> {
  const entry = await db.meta.get(key);
  return entry?.value as MetaValue<K> | undefined;
}

export const writeMeta = <K extends MetaKey>(key: K, value: MetaValue<K>) =>
  // The pair is one of MetaEntry's by construction: the key picks the value's type.
  db.meta.put({ key, value } as MetaEntry);

/** Empties the device's copy: the shop's data, the outbox, the cursor and the session. */
export const wipeLocalData = () =>
  db.transaction('rw', [...shopTables(), db.outbox], () =>
    Promise.all([...shopTables(), db.outbox].map((table) => table.clear())),
  );
