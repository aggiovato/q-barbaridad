import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { units } from '../quantity/quantity';
import { buildPurchase } from './purchase';

const oil = {
  id: 'oil',
  name: 'Aceite',
  unit: 'l' as const,
  cost: { average: cents(400), last: cents(400) },
  onHand: units(10),
};

describe('purchase', () => {
  it('brings stock in, totals the lines and moves the costs', () => {
    const draft = buildPurchase('b1', [{ product: oil, qty: units(10), unitCost: cents(500) }]);
    expect(draft.total).toBe(5000);
    expect(draft.stock).toEqual([
      { productId: 'oil', delta: 10000, reason: 'purchase', refId: 'b1' },
    ]);
    expect(draft.costs[0]?.after).toEqual({ average: 450, last: 500 });
  });

  it('refuses an empty purchase, negative costs and broken quantities', () => {
    expect(() => buildPurchase('b1', [])).toThrow(expect.objectContaining({ code: 'no_lines' }));
    expect(() =>
      buildPurchase('b1', [{ product: oil, qty: units(1), unitCost: cents(-1) }]),
    ).toThrow(expect.objectContaining({ code: 'invalid_amount' }));
    expect(() =>
      buildPurchase('b1', [{ product: oil, qty: units(0), unitCost: cents(1) }]),
    ).toThrow(expect.objectContaining({ code: 'invalid_quantity' }));
  });
});
