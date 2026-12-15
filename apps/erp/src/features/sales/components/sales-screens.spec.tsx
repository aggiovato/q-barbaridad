// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { Notice } from '../../../components/Notice';
import { db, readMeta } from '../../../db/database';
import { id } from '../../../test/fake-api';
import { product, renderAt, sale, seed } from '../../../test/fixtures';
import { SellScreen } from './SellScreen';
import { TodaySalesScreen } from './TodaySalesScreen';

const RICE = product({ id: id(101), name: 'Arroz', unit: 'lb', price: 26000, onHand: 40000 });
const SOAP = product({ id: id(103), name: 'Jabón', unit: 'u', price: 15000, onHand: 20000 });

const sell = () =>
  renderAt(
    '/vender',
    <>
      <SellScreen userId={id(1)} />
      <Notice />
    </>,
    { also: ['/vender/hoy'] },
  );

/** The sale panel beside the products (the phone's sheet holds the same panel). */
const panel = () => screen.getByRole('region', { name: 'Venta' });

describe('selling at the counter', () => {
  beforeEach(() => seed({ products: [RICE, SOAP] }));

  it('adds a pack with a tap, and taking it off can be undone from the notice', async () => {
    sell();
    await userEvent.click(await screen.findByRole('button', { name: /^Jabón/ }));
    await waitFor(() => expect(within(panel()).getByText('1 artículo')).toBeTruthy());

    await userEvent.click(
      within(panel()).getByRole('button', { name: 'Eliminar Jabón de la venta' }),
    );
    expect(await screen.findByText('Quitaste Jabón de la venta')).toBeTruthy();
    await waitFor(async () => expect(await readMeta('ticket')).toEqual([]));

    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    await waitFor(async () => expect(await readMeta('ticket')).toHaveLength(1));
  });

  it('steps a pack line up and down, and changes a loose line’s weight from the line', async () => {
    sell();
    await userEvent.click(await screen.findByRole('button', { name: /^Jabón/ }));
    const line = await within(panel()).findByRole('button', { name: 'Añadir uno de Jabón' });
    await userEvent.click(line);
    await waitFor(async () =>
      expect(await readMeta('ticket')).toEqual([{ productId: SOAP.id, qty: 2000 }]),
    );
    // The line redraws a moment after the ticket is saved: wait for the screen, not the storage.
    await userEvent.click(
      await within(panel()).findByRole('button', { name: 'Quitar uno de Jabón' }),
    );
    await waitFor(async () =>
      expect(await readMeta('ticket')).toEqual([{ productId: SOAP.id, qty: 1000 }]),
    );

    await userEvent.click(screen.getByRole('button', { name: /^Arroz/ }));
    await userEvent.click(await screen.findByRole('button', { name: /^1 lb/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Añadir a la venta' }));
    await userEvent.click(
      await within(panel()).findByRole('button', { name: 'Cambiar la cantidad de Arroz: 1 lb' }),
    );
    await userEvent.click(await screen.findByRole('button', { name: /^2 lb/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cantidad' }));
    await waitFor(async () =>
      expect(await readMeta('ticket')).toContainEqual({ productId: RICE.id, qty: 2000 }),
    );
  });

  it('weighs loose goods: a quantity that is not one is refused, a good one is added', async () => {
    sell();
    await userEvent.click(await screen.findByRole('button', { name: /^Arroz/ }));
    const amount = await screen.findByLabelText('Cantidad (lb)');
    expect(document.activeElement).toBe(amount);

    await userEvent.type(amount, 'abc');
    await userEvent.click(screen.getByRole('button', { name: 'Añadir a la venta' }));
    expect(screen.getByText('Escribe una cantidad mayor que 0, como 1,5.')).toBeTruthy();

    await userEvent.clear(amount);
    await userEvent.click(screen.getByRole('button', { name: /^1,5 lb/ }));
    expect(screen.getByText('390 CUP')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Añadir a la venta' }));
    await waitFor(async () =>
      expect(await readMeta('ticket')).toEqual([{ productId: RICE.id, qty: 1500 }]),
    );
  });

  it('empties the sale from its header, and «Deshacer» brings it all back', async () => {
    sell();
    await userEvent.click(await screen.findByRole('button', { name: /^Jabón/ }));
    await userEvent.click(await within(panel()).findByRole('button', { name: 'Vaciar' }));
    expect(await screen.findByText('Venta vaciada')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    await waitFor(async () => expect(await readMeta('ticket')).toHaveLength(1));
  });
});

describe('today’s sales', () => {
  const day = Number(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Havana' })
      .format(Date.now())
      .replaceAll('-', ''),
  );

  beforeEach(() =>
    seed({ products: [RICE, SOAP], sales: [sale({ id: id(501), day, total: 26000 })] }),
  );

  const today = () =>
    renderAt(
      '/vender/hoy',
      <>
        <TodaySalesScreen />
        <Notice />
      </>,
      { also: ['/vender'] },
    );

  it('heads the list with the day’s summary and a way back to selling', async () => {
    today();
    expect(await screen.findByText('1 venta · 260 CUP')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Volver a Vender' }).getAttribute('href')).toBe(
      '/vender',
    );
  });

  it('voids a sale only with a reason, then says so and strikes it through', async () => {
    today();
    await userEvent.click(await screen.findByRole('button', { name: /^Anular/ }));
    const reason = await screen.findByLabelText('Motivo');
    expect(document.activeElement).toBe(reason);

    await userEvent.click(screen.getByRole('button', { name: 'Anular venta' }));
    expect(screen.getByText('Escribe o elige el motivo.')).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Devolución' }));
    await userEvent.click(screen.getByRole('button', { name: 'Anular venta' }));
    expect(await screen.findByText(/^Anulaste la venta de las/)).toBeTruthy();
    await waitFor(async () =>
      expect((await db.sales.get(id(501)))?.voided?.reason).toBe('Devolución'),
    );
    expect(await screen.findByText('Anulada: Devolución')).toBeTruthy();
  });

  it('says so when there are none yet, with the way to sell', async () => {
    await db.sales.clear();
    today();
    expect(await screen.findByRole('heading', { name: 'Aún no hay ventas hoy' })).toBeTruthy();
  });
});
