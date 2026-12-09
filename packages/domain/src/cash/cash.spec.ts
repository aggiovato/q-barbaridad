import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { cashMovement, countCash, expectedCash, openingBalance } from './cash';

describe('cash', () => {
  it('signs each movement by its kind', () => {
    expect(cashMovement('sale', cents(1000)).amount).toBe(1000);
    expect(cashMovement('void', cents(1000)).amount).toBe(-1000);
    expect(cashMovement('purchase', cents(500)).amount).toBe(-500);
    expect(cashMovement('withdrawal', cents(200), 'luz').amount).toBe(-200);
    expect(cashMovement('correction', cents(-50), 'error de conteo').amount).toBe(-50);
  });

  it('needs a reason to take money out or correct, and a positive amount otherwise', () => {
    expect(() => cashMovement('withdrawal', cents(200))).toThrow(
      expect.objectContaining({ code: 'reason_required' }),
    );
    expect(() => cashMovement('correction', cents(10), ' ')).toThrow(
      expect.objectContaining({ code: 'reason_required' }),
    );
    expect(() => cashMovement('sale', cents(0))).toThrow(
      expect.objectContaining({ code: 'invalid_amount' }),
    );
    expect(() => cashMovement('sale', cents(-5))).toThrow();
  });

  it('expects the opening balance plus every movement, and counts against it', () => {
    const moves = [
      cashMovement('sale', cents(10000)),
      cashMovement('withdrawal', cents(2000), 'proveedor'),
    ];
    const expected = expectedCash(cents(4200), moves);
    expect(expected).toBe(12200);
    expect(countCash(cents(12000), expected)).toEqual({
      counted: 12000,
      expected: 12200,
      difference: -200,
    });
    expect(() => countCash(cents(-1), expected)).toThrow();
  });

  it('opens each day with what the previous one closed with: the till is never emptied', () => {
    expect(openingBalance(undefined)).toBe(0);
    expect(openingBalance(undefined, cents(5000))).toBe(5000);
    expect(
      openingBalance({ expected: cents(12200), lastCount: countCash(cents(12000), cents(12200)) }),
    ).toBe(12000);
    expect(openingBalance({ expected: cents(12200) })).toBe(12200);
  });
});
