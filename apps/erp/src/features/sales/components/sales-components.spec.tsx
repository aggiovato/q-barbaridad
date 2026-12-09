// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import { ProductRow as ProductRowSchema } from '@qb/contracts';
import { cents } from '@qb/domain';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ProductRow } from '../../../db/db.types';
import { id, PRODUCT } from '../../../test/fake-api';
import { ChargeDialog } from './ChargeDialog';
import { ProductTile } from './ProductTile';

const product = (overrides: Partial<Record<keyof ProductRow, unknown>> = {}): ProductRow =>
  ProductRowSchema.parse({ ...PRODUCT, ...overrides });

describe('ProductTile', () => {
  it('names the product and its price, and says when little is left', async () => {
    const onPick = vi.fn();
    const rice = product({ id: id(1), name: 'Arroz', unit: 'lb', onHand: 2000 });
    render(<ProductTile product={rice} onPick={onPick} />);
    const tile = screen.getByRole('button', { name: 'Arroz, 260 CUP el lb' });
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
    const tile = screen.getByRole('button', { name: 'Café, 1.200 CUP' });
    expect(tile.textContent).toMatch(/Oferta/);
    expect(tile.textContent).toMatch(/×2 en la venta/);
  });
});

describe('ChargeDialog', () => {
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
