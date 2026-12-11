import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { basisPoints, isBelowMinMargin, isPriceChange, margin } from './margin';

describe('margin', () => {
  it('gives the unit margin, the share of the price and the markup on cost', () => {
    expect(margin(cents(200), cents(260))).toEqual({
      unit: 60,
      onPrice: 2308,
      onCost: 3000,
      belowCost: false,
    });
  });

  it('leaves the percentages out where they cannot be computed', () => {
    expect(margin(cents(0), cents(100)).onCost).toBeUndefined();
    expect(margin(cents(100), cents(0)).onPrice).toBeUndefined();
    expect(margin(cents(300), cents(260)).belowCost).toBe(true);
  });

  it('flags a price under the minimum margin only when one is set', () => {
    expect(isBelowMinMargin(cents(300), cents(260), basisPoints(0))).toBe(false);
    expect(isBelowMinMargin(cents(200), cents(260), basisPoints(2000))).toBe(false);
    expect(isBelowMinMargin(cents(200), cents(240), basisPoints(2000))).toBe(true);
  });

  it('records a price change only when something changed', () => {
    const now = { cost: cents(200), price: cents(260) };
    expect(isPriceChange(now, { ...now })).toBe(false);
    expect(isPriceChange(now, { ...now, price: cents(280) })).toBe(true);
  });
});
