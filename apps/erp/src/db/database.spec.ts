import 'fake-indexeddb/auto';
import { Dexie } from 'dexie';
import { describe, expect, it } from 'vitest';

describe('the device database', () => {
  it('gives the products already here the percent their offer price stands for', async () => {
    // A device on version 2: products with an offer price and no offer yet.
    const older = new Dexie('qb-erp');
    older.version(2).stores({ products: 'id, name, categoryId, lifecycle', meta: 'key' });
    await older.table('products').bulkAdd([
      { id: 'a', name: 'Café', price: 135000, offerPrice: 120000 },
      { id: 'b', name: 'Arroz', price: 26000, offerPrice: null },
    ]);
    await older.table('meta').put({ key: 'cursor', value: 'c1' });
    older.close();

    const { db } = await import('./database');
    expect(await db.products.get('a')).toMatchObject({ offer: { active: true, percent: 11 } });
    expect(await db.products.get('b')).toMatchObject({ offer: { active: false, percent: null } });
    // A full pull then brings the server's own.
    expect(await db.meta.get('cursor')).toBeUndefined();
  });
});
