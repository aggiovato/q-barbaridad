// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { getProduct, type Product } from '../catalog';
import {
  changeLine,
  clearOrder,
  dismissNotice,
  placeOrder,
  removeLine,
  setQuantity,
  undoRemove,
  useLineQuantity,
  useOrderLines,
  useOrderNotice,
  useOrderSummary,
  useReservations,
} from './order-store';

const product = (slug: string): Product => {
  const found = getProduct(slug);
  if (!found) throw new Error(`no product ${slug}`);
  return found;
};
const rice = product('arroz'); // 260 CUP, 40 in stock
const coffee = product('cafe-molido'); // 1200 CUP, 3 in stock
const soap = product('jabon-de-bano'); // 150 CUP

const customer = { name: 'Ana', phone: '51234567', note: '' };

function useOrder() {
  return {
    lines: useOrderLines(),
    summary: useOrderSummary(),
    notice: useOrderNotice(),
    rice: useLineQuantity('arroz'),
  };
}

beforeEach(() => {
  localStorage.clear();
  clearOrder();
});

describe('the order', () => {
  it('adds a line with a snapshot of the product and announces it', () => {
    const { result } = renderHook(useOrder);
    act(() => setQuantity(rice, 2));
    expect(result.current.lines).toEqual([
      expect.objectContaining({ slug: 'arroz', name: rice.name, price: rice.price, quantity: 2 }),
    ]);
    expect(result.current.rice).toBe(2);
    expect(result.current.notice).toMatchObject({ kind: 'added', slug: 'arroz' });
  });

  it('announces only new lines, not a quantity change', () => {
    const { result } = renderHook(useOrder);
    act(() => setQuantity(rice, 1));
    act(() => dismissNotice());
    act(() => setQuantity(rice, 3));
    expect(result.current.rice).toBe(3);
    expect(result.current.notice).toBeNull();
  });

  it('never orders more than the stock', () => {
    const { result } = renderHook(useOrder);
    act(() => setQuantity(coffee, 9));
    expect(result.current.lines[0]?.quantity).toBe(3);
    act(() => changeLine('cafe-molido', 7));
    expect(result.current.lines[0]?.quantity).toBe(3);
  });

  it('totals items and money in cents', () => {
    const { result } = renderHook(useOrder);
    act(() => {
      setQuantity(rice, 2);
      setQuantity(coffee, 1);
    });
    expect(result.current.summary).toEqual({ items: 3, total: 2 * 26000 + 120000 });
  });

  it('keeps the order across reloads, in localStorage', () => {
    act(() => setQuantity(rice, 2));
    const saved: unknown = JSON.parse(localStorage.getItem('qb-cart') ?? 'null');
    expect(saved).toEqual([expect.objectContaining({ slug: 'arroz', quantity: 2 })]);
  });

  it('removes a line at 0 and puts it back where it was on undo', () => {
    const { result } = renderHook(useOrder);
    act(() => {
      setQuantity(rice, 1);
      setQuantity(coffee, 1);
      setQuantity(soap, 1);
    });
    act(() => changeLine('cafe-molido', 0));
    expect(result.current.lines.map((line) => line.slug)).toEqual(['arroz', 'jabon-de-bano']);
    expect(result.current.notice).toMatchObject({ kind: 'removed', index: 1 });
    act(() => undoRemove());
    expect(result.current.lines.map((line) => line.slug)).toEqual([
      'arroz',
      'cafe-molido',
      'jabon-de-bano',
    ]);
    expect(result.current.notice).toBeNull();
  });

  it('ignores removing a line that is not there', () => {
    const { result } = renderHook(useOrder);
    act(() => removeLine('nada'));
    expect(result.current.notice).toBeNull();
  });

  it('changes a line whose product left the catalog, by its snapshot', () => {
    const { result } = renderHook(useOrder);
    act(() => setQuantity({ ...soap, slug: 'retirado', stock: 5 }, 2));
    act(() => changeLine('retirado', 4));
    expect(result.current.lines[0]).toMatchObject({ slug: 'retirado', quantity: 4 });
  });

  it('clears the lines and the notice', () => {
    const { result } = renderHook(useOrder);
    act(() => setQuantity(rice, 1));
    act(() => clearOrder());
    expect(result.current.lines).toEqual([]);
    expect(result.current.summary).toEqual({ items: 0, total: 0 });
    expect(result.current.notice).toBeNull();
  });
});

describe('placeOrder', () => {
  it('records the reservation with the next order code and leaves the basket to the caller', () => {
    const { result } = renderHook(() => ({ lines: useOrderLines(), saved: useReservations() }));
    act(() => setQuantity(rice, 2));
    let reservation: ReturnType<typeof placeOrder> | undefined;
    act(() => {
      reservation = placeOrder(customer);
    });
    expect(reservation?.number).toBe('QB_0001AA');
    expect(reservation).toMatchObject({ customer, total: 52000, lines: [{ slug: 'arroz' }] });
    expect(result.current.saved?.[0]).toEqual(reservation);
    expect(result.current.lines).toHaveLength(1);
  });

  it('never repeats a number and keeps the newest 20', () => {
    const numbers = new Set<string>();
    for (let i = 0; i < 25; i++) numbers.add(placeOrder(customer).number);
    expect(numbers.size).toBe(25);
    expect([...numbers].at(-1)).toBe('QB_0025AA');
    const { result } = renderHook(useReservations);
    expect(result.current).toHaveLength(20);
  });
});
