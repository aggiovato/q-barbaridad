import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { formatQty, isSellableQty, lineAmount, parseQty, qty, units } from './quantity';

describe('quantities', () => {
  it('holds packs and loose goods as thousandths', () => {
    expect(units(2)).toBe(2000);
    expect(units(1.5)).toBe(1500);
  });

  it('sells packs whole and loose goods to the gram or millilitre', () => {
    expect(isSellableQty(qty(2000), 'u')).toBe(true);
    expect(isSellableQty(qty(1500), 'u')).toBe(false);
    expect(isSellableQty(qty(1500), 'lb')).toBe(true);
    expect(isSellableQty(qty(250), 'l')).toBe(true);
    expect(isSellableQty(qty(0), 'kg')).toBe(false);
  });

  it('prices a quantity to the cent, half up', () => {
    expect(lineAmount(cents(26000), units(2))).toBe(52000);
    expect(lineAmount(cents(235), qty(1500))).toBe(353); // 3,525 → 3,53
    expect(lineAmount(cents(235), qty(1499))).toBe(352);
    expect(lineAmount(cents(-235), qty(1500))).toBe(-353);
  });

  it('reads what people type and writes it back', () => {
    expect(parseQty('1,5')).toBe(1500);
    expect(parseQty(' 0.250 ')).toBe(250);
    expect(parseQty('2')).toBe(2000);
    expect(parseQty('1,2345')).toBeUndefined();
    expect(parseQty('-1')).toBeUndefined();
    expect(parseQty('')).toBeUndefined();
    expect(formatQty(qty(1500), 'lb')).toBe('1,5 lb');
    expect(formatQty(qty(2000), 'u')).toBe('2 u');
    expect(formatQty(qty(250), 'kg')).toBe('0,25 kg');
  });
});
