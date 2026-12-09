import { describe, expect, it } from 'vitest';
import { qty, units } from '../quantity/quantity';
import { countDifference, recount, stockOnHand, writeOff } from './stock';

const at = (minute: number) => Date.UTC(2026, 11, 9, 10, minute);

describe('stock', () => {
  it('is the sum of its movements, whatever order they arrive in', () => {
    const moves = [
      { delta: units(10), at: at(0) },
      { delta: qty(-1500), at: at(1) },
      { delta: units(-2), at: at(2) },
    ];
    expect(stockOnHand(moves)).toBe(6500);
    expect(stockOnHand([...moves].reverse())).toBe(6500);
  });

  it('starts again from the latest count and adds what came after', () => {
    const moves = [
      { delta: units(10), at: at(0) },
      { delta: units(-1), at: at(20) },
    ];
    const counts = [{ counted: units(7), at: at(10) }];
    expect(stockOnHand(moves, counts)).toBe(6000);
  });

  it('keeps a sale another device pushed while a count was on its way', () => {
    // Device A counts 5 at 10:00, offline. Device B sells 1 at 10:05 and syncs first.
    const opening = { delta: units(8), at: at(-60) };
    const saleB = { delta: units(-1), at: at(5) };
    const countA = { counted: units(5), at: at(0) };
    // Whatever order the server learns them in, the shelf holds 4.
    expect(stockOnHand([opening, saleB], [countA])).toBe(4000);
    // A sale made before the count but synced after it was already off the shelf when counted.
    const lateSale = { delta: units(-1), at: at(-5) };
    expect(stockOnHand([opening, saleB, lateSale], [countA])).toBe(4000);
  });

  it('reports what a count found missing against the facts at that moment', () => {
    const moves = [
      { delta: units(8), at: at(-60) },
      { delta: units(-1), at: at(5) },
    ];
    expect(countDifference(moves, [], { counted: units(5), at: at(0) })).toBe(-3000);
  });

  it('records a count with its moment and refuses a negative one', () => {
    expect(recount('p1', units(5), at(0), ' estante ')).toEqual({
      productId: 'p1',
      counted: 5000,
      at: at(0),
      note: 'estante',
    });
    expect(() => recount('p1', units(-1), at(0))).toThrow(
      expect.objectContaining({ code: 'invalid_quantity' }),
    );
  });

  it('writes goods off with a reason', () => {
    expect(writeOff('p1', units(1), ' roto ')).toEqual({
      productId: 'p1',
      delta: -1000,
      reason: 'waste',
      note: 'roto',
    });
    expect(() => writeOff('p1', units(1), '  ')).toThrow(
      expect.objectContaining({ code: 'reason_required' }),
    );
    expect(() => writeOff('p1', units(0), 'x')).toThrow();
  });
});
