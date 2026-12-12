// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { ProductRow as ProductRowSchema } from '@qb/contracts';
import { cents } from '@qb/domain';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { db, wipeLocalData } from '../../../db/database';
import type { ProductRow } from '../../../db/db.types';
import { id, PRODUCT } from '../../../test/fake-api';
import { ChargeDialog } from './ChargeDialog';
import { ProductPicker } from './ProductPicker';
import { ProductTile } from './ProductTile';

const product = (overrides: Partial<Record<keyof ProductRow, unknown>> = {}): ProductRow =>
  ProductRowSchema.parse({ ...PRODUCT, ...overrides });

describe('ProductTile', () => {
  it('names the product and its price, and says when little is left', async () => {
    const onPick = vi.fn();
    const rice = product({ id: id(1), name: 'Arroz', unit: 'lb', onHand: 2000 });
    render(<ProductTile product={rice} onPick={onPick} />);
    const tile = screen.getByRole('button', { name: 'Arroz, 260 CUP el lb, quedan 2 lb' });
    expect(tile.textContent).toMatch(/Quedan 2 lb/);
    await userEvent.click(tile);
    expect(onPick).toHaveBeenCalledWith(rice);
  });

  it('charges the offer and shows how many are on the sale', () => {
    const coffee = product({
      id: id(2),
      name: 'Café',
      unit: 'u',
      price: 135000,
      offerPrice: 120000,
    });
    render(<ProductTile product={coffee} inTicket={2000} onPick={() => undefined} />);
    const tile = screen.getByRole('button', {
      name: 'Café, 1.200 CUP, oferta del 11 %, antes 1.350 CUP, 2 en la venta',
    });
    expect(tile.textContent).toMatch(/-11%/);
    expect(tile.textContent).toMatch(/×2/);
  });
});

describe('ChargeDialog', () => {
  it('starts in «Recibido» and confirms with Enter', async () => {
    const onConfirm = vi.fn(async () => cents(50000));
    render(
      <ChargeDialog open total={cents(50000)} onConfirm={onConfirm} onClose={() => undefined} />,
    );
    const received = screen.getByLabelText(/Recibido/);
    expect(document.activeElement).toBe(received);
    await userEvent.type(received, '1.000{Enter}');
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('never charges a short sale with Enter, only with the button that says so', async () => {
    const onConfirm = vi.fn(async () => cents(50000));
    render(
      <ChargeDialog open total={cents(50000)} onConfirm={onConfirm} onClose={() => undefined} />,
    );
    await userEvent.type(screen.getByLabelText(/Recibido/), '300{Enter}');
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole('button', { name: 'Cobrar igualmente (faltan 200 CUP)' }),
    );
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('works out the change, says what is missing, and confirms', async () => {
    const onConfirm = vi.fn(async () => cents(187000));
    render(
      <ChargeDialog open total={cents(187000)} onConfirm={onConfirm} onClose={() => undefined} />,
    );
    const received = screen.getByLabelText(/Recibido/);
    await userEvent.type(received, '1.500');
    expect(screen.getByText('Faltan')).toBeTruthy();
    expect(screen.getByText('370 CUP')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: '2.000 CUP' }));
    expect(screen.getByText('Cambio')).toBeTruthy();
    expect(screen.getByText('130 CUP')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar venta' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(await screen.findByRole('heading', { name: 'Venta registrada' })).toBeTruthy();
  });
});

describe('ProductPicker', () => {
  it('adds the product whose code was typed, on Enter, and empties the search', async () => {
    await wipeLocalData();
    const coffee = product({ id: id(7), name: 'Café molido', sku: 'CAF-250', unit: 'u' });
    const coffeeBeans = product({ id: id(8), name: 'Café en grano', sku: 'CAF-250-G', unit: 'u' });
    await db.products.bulkPut([coffee, coffeeBeans]);
    const onPick = vi.fn();
    render(<ProductPicker title="Vender" inTicket={new Map()} onPick={onPick} />);
    const search = screen.getByRole('searchbox', { name: 'Buscar producto' }) as HTMLInputElement;
    await userEvent.type(search, 'caf-250');
    await screen.findByText('2 productos');
    await userEvent.keyboard('{Enter}');
    expect(onPick).toHaveBeenCalledWith(coffee);
    expect(search.value).toBe('');
  });
});
