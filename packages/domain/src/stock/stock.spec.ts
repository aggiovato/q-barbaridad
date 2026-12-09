import { describe, expect, it } from 'vitest';
import { qty, units } from '../quantity/quantity';
import { countTo, stockOnHand, writeOff } from './stock';

describe('stock', () => {
  it('is the sum of its movements, whatever order they arrive in', () => {
    const moves = [{ delta: units(10) }, { delta: qty(-1500) }, { delta: units(-2) }];
    expect(stockOnHand(moves)).toBe(6500);
    expect(stockOnHand([...moves].reverse())).toBe(6500);
  });

  it('records a recount as the difference, and nothing when it agrees', () => {
    expect(countTo('p1', units(7), units(5))).toEqual({
      productId: 'p1',
      delta: -2000,
      reason: 'count',
    });
    expect(countTo('p1', units(-1), units(0))).toEqual({
      productId: 'p1',
      delta: 1000,
      reason: 'count',
    });
    expect(countTo('p1', units(5), units(5))).toBeUndefined();
    expect(() => countTo('p1', units(5), units(-1))).toThrow();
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
