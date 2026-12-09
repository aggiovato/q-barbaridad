import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { qty, units } from '../quantity/quantity';
import { buildSale, saleProfit, saleStock, voidSaleStock } from './sale';
import type { SaleableProduct } from './sale.types';

const rice: SaleableProduct = {
  id: 'rice',
  name: 'Arroz',
  unit: 'lb',
  price: cents(26000),
  averageCost: cents(20000),
  lifecycle: 'active',
  onHand: units(10),
  reserved: units(2),
};
const soap: SaleableProduct = {
  ...rice,
  id: 'soap',
  name: 'Jabón',
  unit: 'u',
  price: cents(12000),
  averageCost: cents(9000),
};

describe('sale', () => {
  it('snapshots price and average cost per line, and totals them', () => {
    const sale = buildSale([
      { product: rice, qty: qty(1500) },
      { product: soap, qty: units(2) },
    ]);
    expect(sale.lines[0]).toMatchObject({
      name: 'Arroz',
      qty: 1500,
      unitPrice: 26000,
      unitCost: 20000,
      amount: 39000,
      cost: 30000,
    });
    expect(sale.total).toBe(63000);
    expect(sale.cost).toBe(48000);
    expect(saleProfit(sale)).toBe(15000);
    expect(sale.shortOf).toEqual([]);
  });

  it('merges the same product into one line', () => {
    const sale = buildSale([
      { product: soap, qty: units(1) },
      { product: soap, qty: units(2) },
    ]);
    expect(sale.lines).toHaveLength(1);
    expect(sale.lines[0]?.qty).toBe(3000);
  });

  it('sells past the available stock but says so', () => {
    const sale = buildSale([{ product: rice, qty: units(9) }]);
    expect(sale.shortOf).toEqual([{ productId: 'rice', name: 'Arroz', available: 8000 }]);
  });

  it('refuses an empty basket, broken quantities and retired products', () => {
    expect(() => buildSale([])).toThrow(expect.objectContaining({ code: 'no_lines' }));
    expect(() => buildSale([{ product: soap, qty: qty(1500) }])).toThrow(
      expect.objectContaining({ code: 'invalid_quantity' }),
    );
    expect(() =>
      buildSale([{ product: { ...soap, lifecycle: 'retired' }, qty: units(1) }]),
    ).toThrow(expect.objectContaining({ code: 'product_retired' }));
    expect(buildSale([{ product: { ...soap, lifecycle: 'paused' }, qty: units(1) }]).total).toBe(
      12000,
    );
  });

  it('takes stock out, and a void puts it back once, with a reason', () => {
    const { lines } = buildSale([{ product: soap, qty: units(2) }]);
    expect(saleStock('s1', lines)).toEqual([
      { productId: 'soap', delta: -2000, reason: 'sale', refId: 's1' },
    ]);
    expect(voidSaleStock('s1', lines, 'cobro equivocado', false)).toEqual([
      { productId: 'soap', delta: 2000, reason: 'sale_void', refId: 's1' },
    ]);
    expect(() => voidSaleStock('s1', lines, ' ', false)).toThrow(
      expect.objectContaining({ code: 'reason_required' }),
    );
    expect(() => voidSaleStock('s1', lines, 'otra vez', true)).toThrow(
      expect.objectContaining({ code: 'already_voided' }),
    );
  });
});
