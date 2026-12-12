// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { ProductRow as ProductRowSchema } from '@qb/contracts';
import { businessDay, cents, qty, units } from '@qb/domain';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, readMeta, wipeLocalData } from '../../db/database';
import type { ProductRow } from '../../db/db.types';
import { id, ME, PRODUCT } from '../../test/fake-api';
import { registerSale } from './actions/register-sale';
import { addToTicket, clearTicket, restoreTicket, setTicketQty } from './actions/ticket';
import { voidSale } from './actions/void-sale';
import { leftText } from '../../lib/stock';
import { changeSuggestions, searchProducts } from './selling';

const product = (overrides: Partial<Record<keyof ProductRow, unknown>> = {}): ProductRow =>
  ProductRowSchema.parse({ ...PRODUCT, ...overrides });

const RICE = product({ id: id(101), name: 'Arroz', unit: 'lb', price: 26000, onHand: 40000 });
const COFFEE = product({
  id: id(102),
  name: 'Café molido',
  sku: 'CAF-250',
  unit: 'u',
  price: 135000,
  offerPrice: 120000,
  onHand: 1000,
});
const SOAP = product({ id: id(103), name: 'Jabón de baño', unit: 'u', price: 15000 });

beforeEach(async () => {
  await wipeLocalData();
  await db.products.bulkPut([RICE, COFFEE, SOAP]);
});

describe('searching', () => {
  it('ignores accents and case, matches every word and the SKU, and leads with the start', () => {
    const all = [RICE, COFFEE, SOAP, product({ id: id(104), name: 'Arroz con leche' })];
    expect(searchProducts(all, 'cafe').map((each) => each.name)).toEqual(['Café molido']);
    expect(searchProducts(all, 'caf-250')).toEqual([COFFEE]);
    expect(searchProducts(all, 'jabon bano')).toEqual([SOAP]);
    expect(searchProducts(all, 'leche arroz').map((each) => each.name)).toEqual([
      'Arroz con leche',
    ]);
    expect(searchProducts(all, '   ')).toEqual([]);
  });

  it('never offers a retired product', () => {
    expect(searchProducts([product({ lifecycle: 'retired' })], 'arroz')).toEqual([]);
  });
});

describe('stock words', () => {
  it('agree with the amount left', () => {
    expect(leftText(qty(1000), 'u')).toBe('Queda 1 u');
    expect(leftText(qty(3000), 'u')).toBe('Quedan 3 u');
    expect(leftText(qty(1500), 'lb')).toBe('Quedan 1,5 lb');
  });
});

describe('undoing at the counter', () => {
  it('brings an emptied sale back, keeping what was added since', async () => {
    await addToTicket(SOAP, units(2));
    await addToTicket(RICE, qty(1500));
    const before = await clearTicket();
    await addToTicket(COFFEE, units(1));
    await restoreTicket(before);
    expect(await readMeta('ticket')).toEqual([
      { productId: SOAP.id, qty: 2000 },
      { productId: RICE.id, qty: 1500 },
      { productId: COFFEE.id, qty: 1000 },
    ]);
  });

  it('puts a removed line back where it was', async () => {
    await addToTicket(SOAP, units(1));
    await addToTicket(RICE, qty(1500));
    const before = await setTicketQty(SOAP.id, qty(0));
    await setTicketQty(RICE.id, qty(2000));
    await restoreTicket(before);
    expect(await readMeta('ticket')).toEqual([
      { productId: SOAP.id, qty: 1000 },
      { productId: RICE.id, qty: 2000 },
    ]);
  });
});

describe('change suggestions', () => {
  it('offers the exact total and the next round notes', () => {
    const notes = [10000, 20000, 50000, 100000].map(cents);
    expect(changeSuggestions(cents(187000), notes)).toEqual([187000, 190000, 200000]);
    expect(changeSuggestions(cents(50000), notes)).toEqual([50000, 60000, 100000]);
  });
});

describe('ringing up a sale', () => {
  it('adds to a line already there and refuses half a pack', async () => {
    await addToTicket(SOAP, units(1));
    await addToTicket(SOAP, units(2));
    await addToTicket(RICE, qty(1500));
    expect(await readMeta('ticket')).toEqual([
      { productId: SOAP.id, qty: 3000 },
      { productId: RICE.id, qty: 1500 },
    ]);
    await expect(addToTicket(SOAP, qty(500))).rejects.toThrow();
    await setTicketQty(SOAP.id, qty(0));
    expect(await readMeta('ticket')).toEqual([{ productId: RICE.id, qty: 1500 }]);
  });

  it('records the sale at the offer price, queues it and takes the stock, in one go', async () => {
    await addToTicket(COFFEE, units(2));
    await addToTicket(RICE, qty(1500));
    const { saleId, total } = await registerSale(ME.id);

    expect(total).toBe(2 * 120000 + 39000);
    const [entry] = await db.outbox.toArray();
    expect(entry?.command).toMatchObject({
      type: 'sale.register',
      payload: {
        saleId,
        lines: [
          { productId: COFFEE.id, qty: 2000, unitPrice: 120000 },
          { productId: RICE.id, qty: 1500, unitPrice: 26000 },
        ],
      },
    });
    expect(await db.sales.get(saleId)).toMatchObject({
      total,
      byUser: ME.id,
      day: businessDay(Date.now()),
      voided: null,
    });
    expect((await db.products.get(COFFEE.id))?.onHand).toBe(-1000);
    expect((await db.products.get(RICE.id))?.onHand).toBe(38500);
    expect(await readMeta('ticket')).toEqual([]);
  });

  it('writes nothing when the domain refuses the sale', async () => {
    await addToTicket(SOAP, units(1));
    await db.products.update(SOAP.id, { lifecycle: 'retired' });
    await expect(registerSale(ME.id)).rejects.toThrow(/Retired/);
    expect(await db.sales.count()).toBe(0);
    expect(await db.outbox.count()).toBe(0);
    expect(await readMeta('ticket')).toHaveLength(1);
  });

  it('voids once, with a reason, putting the goods back', async () => {
    await addToTicket(SOAP, units(2));
    const { saleId } = await registerSale(ME.id);
    await expect(voidSale(saleId, '  ')).rejects.toThrow(/reason/);
    await voidSale(saleId, 'Error al cobrar');
    expect((await db.sales.get(saleId))?.voided).toMatchObject({ reason: 'Error al cobrar' });
    expect((await db.products.get(SOAP.id))?.onHand).toBe(SOAP.onHand);
    expect((await db.outbox.toArray()).map(({ command }) => command.type)).toEqual([
      'sale.register',
      'sale.void',
    ]);
    await expect(voidSale(saleId, 'Otra vez')).rejects.toThrow(/already/);
  });
});
