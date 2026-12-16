// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { screen, within } from '@testing-library/react';
import { OrderRow as OrderSchema } from '@qb/contracts';
import { businessDay } from '@qb/domain';
import { beforeEach, describe, expect, it } from 'vitest';
import { TabBar } from '../../app/shell/TabBar';
import { db } from '../../db/database';
import type { OrderRow } from '../../db/db.types';
import { id } from '../../test/fake-api';
import { product, renderAt, sale, seed } from '../../test/fixtures';
import { HomeScreen } from './components/HomeScreen';

const TODAY = businessDay(Date.now(), 'America/Havana');

const order = (n: number, overrides: Partial<OrderRow> = {}): OrderRow =>
  OrderSchema.parse({
    id: id(700 + n),
    code: `QB_000${n}AA`,
    status: 'placed',
    hold: 'standard',
    fulfilment: 'pickup',
    customerName: ['Ana', 'Luis', 'Marta'][n - 1],
    customerPhone: '51234567',
    deliveryAddress: null,
    note: null,
    total: 26000,
    createdAt: Date.now(),
    expiresAt: Date.now() + n * 3_600_000,
    lines: [],
    ...overrides,
  });

const SOAP = product({ id: id(102), name: 'Jabón', onHand: 2000 });
const CANDLES = product({ id: id(103), name: 'Velas', onHand: 0 });

describe('Inicio', () => {
  beforeEach(async () => {
    await seed({
      products: [product(), SOAP, CANDLES],
      sales: [
        sale({ id: id(501), day: TODAY, total: 26000, cost: 19500 }),
        sale({ id: id(502), day: TODAY, total: 14000, cost: 10500 }),
        sale({ id: id(503), day: TODAY, total: 9000, cost: 1, voided: { reason: 'Error', at: 1 } }),
        sale({ id: id(504), day: TODAY - 1, total: 99000 }),
      ],
    });
    await db.orders.bulkPut([
      order(2, { status: 'ready' }),
      order(1),
      order(3, { status: 'picked_up' }),
    ]);
  });

  it('leads with what the day has made, how many sales and, for the owner, the margin', async () => {
    renderAt('/', <HomeScreen editsRange />);
    const band = await screen.findByRole('region', { name: 'Hoy llevas' });
    expect(within(band).getByText('400 CUP')).toBeTruthy();
    expect(band.textContent).toMatch(/2 ventas · margen 25\s%/);
    expect(within(band).getByRole('link', { name: 'Vender' }).getAttribute('href')).toBe('/vender');
    expect(
      within(band)
        .getByRole('link', { name: /^Pedidos · 2/ })
        .getAttribute('href'),
    ).toBe('/pedidos');
  });

  it('lists what waits: open orders soonest first, then what runs out, with the way to each', async () => {
    renderAt('/', <HomeScreen editsRange />);
    const attention = await screen.findByRole('region', { name: 'Por atender' });
    const rows = within(attention)
      .getAllByRole('listitem')
      .map((row) => row.textContent);
    expect(rows[0]).toMatch(/^QB_0001AA.*Ana.*vence/);
    expect(rows[1]).toMatch(/^QB_0002AA.*Luis.*Preparado/);
    expect(rows.slice(2, 4)).toEqual([
      expect.stringMatching(/^Velas.*Agotado/),
      expect.stringMatching(/^Jabón/),
    ]);
    expect(
      within(attention)
        .getByRole('link', { name: /^Velas/ })
        .getAttribute('href'),
    ).toBe(`/productos/${CANDLES.id}`);
  });

  it('opens no product for the assistant, who does not edit the range', async () => {
    renderAt('/', <HomeScreen editsRange={false} />);
    const attention = await screen.findByRole('region', { name: 'Por atender' });
    expect(within(attention).queryByRole('link', { name: /^Velas/ })).toBeNull();
  });

  it('says what sells most today and when the busiest hour was', async () => {
    renderAt('/', <HomeScreen editsRange />);
    const best = await screen.findByRole('region', { name: 'Lo que más sale hoy' });
    expect(best.textContent).toMatch(/Arroz.*en 2 ventas/);
    expect(
      screen.getByRole('img', { name: /^La hora con más ventas, de \d+ a \d+: 2 ventas\.$/ }),
    ).toBeTruthy();
  });

  it('starts an empty day calmly', async () => {
    await seed();
    renderAt('/', <HomeScreen editsRange />);
    expect(await screen.findByText('Aún ninguna venta')).toBeTruthy();
    expect(screen.getByText('Nada pendiente por ahora.')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Aún ninguna venta hoy.' })).toBeTruthy();
  });
});

describe('the tab bar', () => {
  it('counts the store orders waiting on «Pedidos», and leaves «Inicio» to the logo', async () => {
    await seed();
    await db.orders.bulkPut([
      order(1),
      order(2, { status: 'ready' }),
      order(3, { status: 'cancelled' }),
    ]);
    renderAt('/vender', <TabBar />, { pattern: '/vender' });
    // The badge is drawn for the eye; the count is read with the name.
    expect(await screen.findByRole('link', { name: /^Pedidos\s?, 2 por atender$/ })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Inicio' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Vender' }).getAttribute('aria-current')).toBe('page');
  });
});
