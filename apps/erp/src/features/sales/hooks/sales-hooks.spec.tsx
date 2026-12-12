// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { TopSellers } from '@qb/contracts';
import { renderHook, waitFor } from '@testing-library/react';
import { cents, units } from '@qb/domain';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, writeMeta } from '../../../db/database';
import { id } from '../../../test/fake-api';
import { product, sale, seed } from '../../../test/fixtures';
import { recordCommand } from '../../sync';
import { useTicket } from './use-ticket';
import { useTodaySales } from './use-today-sales';
import { useTopSellers } from './use-top-sellers';

const RICE = product({ id: id(101), name: 'Arroz', unit: 'lb', price: 26000, onHand: 40000 });
const COFFEE = product({
  id: id(102),
  name: 'Café',
  unit: 'u',
  price: 135000,
  offerPrice: 120000,
  onHand: 1000,
});
const SOAP = product({ id: id(103), name: 'Jabón', unit: 'u', price: 15000, onHand: 0 });
const OLD = product({ id: id(104), name: 'Vela', unit: 'u', price: 5000, lifecycle: 'retired' });

beforeEach(() => seed({ products: [RICE, COFFEE, SOAP, OLD] }));

/** The hook's first answer once the device copy has been read. */
async function settled<T>(hook: () => T | undefined) {
  const { result } = renderHook(hook);
  await waitFor(() => expect(result.current).toBeDefined());
  return result.current as T;
}

describe('the sale being rung up', () => {
  it('prices each line as the product is now, the offer included, and counts articles', async () => {
    await writeMeta('ticket', [
      { productId: RICE.id, qty: 1500 },
      { productId: COFFEE.id, qty: 2000 },
    ]);
    const ticket = await settled(useTicket);
    expect(ticket.items.map((item) => [item.product.name, item.unitPrice, item.amount])).toEqual([
      ['Arroz', 26000, 39000],
      ['Café', 120000, 240000],
    ]);
    // A loose line counts once; packs by the unit.
    expect(ticket.count).toBe(3);
    expect(ticket.total).toBe(cents(279000));
  });

  it('says when a line takes more than is left, and leaves a retired one out of the total', async () => {
    await writeMeta('ticket', [
      { productId: COFFEE.id, qty: units(2) },
      { productId: OLD.id, qty: units(1) },
    ]);
    const ticket = await settled(useTicket);
    expect(ticket.items.map((item) => [item.product.name, item.short, item.retired])).toEqual([
      ['Café', true, false],
      ['Vela', false, true],
    ]);
    expect(ticket.total).toBe(cents(240000));
  });

  it('skips a line whose product is no longer on this device', async () => {
    await writeMeta('ticket', [{ productId: id(999), qty: units(1) }]);
    expect((await settled(useTicket)).items).toEqual([]);
  });
});

describe('today’s sales', () => {
  it('lists them newest first, keeps voided ones out of the total and marks what is unsent', async () => {
    const now = Date.now();
    const day = Number(
      new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Havana' })
        .format(now)
        .replaceAll('-', ''),
    );
    await db.sales.bulkPut([
      sale({ id: id(501), day, soldAt: now - 2000, total: 26000 }),
      sale({ id: id(502), day, soldAt: now - 1000, total: 15000 }),
      sale({ id: id(503), day, soldAt: now, total: 9000, voided: { reason: 'Error', at: now } }),
      sale({ id: id(504), day: day - 1, soldAt: now - 86_400_000, total: 99000 }),
    ]);
    await recordCommand('sale.register', {
      saleId: id(502),
      lines: [{ productId: SOAP.id, qty: 1000, unitPrice: 15000 }],
    });
    const today = await settled(useTodaySales);
    expect(today.sales.map((each) => [each.id, each.unsent])).toEqual([
      [id(503), false],
      [id(502), true],
      [id(501), false],
    ]);
    expect(today.count).toBe(2);
    expect(today.total).toBe(cents(41000));
    expect(today.summary).toBe('2 ventas · 410 CUP');
  });
});

describe('the quick-sale grid', () => {
  it('follows the server’s ranking, then names, with sold-out and retired products off the top', async () => {
    await writeMeta(
      'topSellers',
      TopSellers.parse({ day: 20261212, productIds: [SOAP.id, COFFEE.id] }),
    );
    const top = await settled(useTopSellers);
    // Soap leads the ranking but is sold out, so it goes last; the retired candle never shows.
    expect(top.products.map((each) => each.name)).toEqual(['Café', 'Arroz', 'Jabón']);
    expect(top.catalogue).toBe(4);
  });
});
