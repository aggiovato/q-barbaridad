import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { units } from '../quantity/quantity';
import { receiveAtCost } from './costing';

describe('costing', () => {
  it('averages what is on hand with what arrives, and keeps the last cost apart', () => {
    // 10 at 200 and 10 more at 260: average 230, last 260.
    expect(
      receiveAtCost({ average: cents(200), last: cents(200) }, units(10), units(10), cents(260)),
    ).toEqual({
      average: 230,
      last: 260,
    });
  });

  it('weighs by quantity, loose goods included', () => {
    // 1,5 lb at 100 and 0,5 lb at 140: (150 + 70) / 2 = 110.
    expect(
      receiveAtCost({ average: cents(100), last: cents(100) }, units(1.5), units(0.5), cents(140))
        .average,
    ).toBe(110);
  });

  it('starts over from the purchase cost when there is nothing on hand', () => {
    const before = { average: cents(500), last: cents(500) };
    expect(receiveAtCost(before, units(0), units(5), cents(300))).toEqual({
      average: 300,
      last: 300,
    });
    expect(receiveAtCost(before, units(-1), units(5), cents(300))).toEqual({
      average: 300,
      last: 300,
    });
  });
});
