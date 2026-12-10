import { describe, expect, it } from 'vitest';
import {
  addCents,
  cents,
  discountPercent,
  formatMoney,
  fromPesos,
  multiplyCents,
  parseMoney,
  subtractCents,
} from './money';

describe('money', () => {
  it('formats cents with es grouping and the CUP code', () => {
    expect(formatMoney(cents(123456))).toBe('1.234,56 CUP');
  });

  it('drops the decimals of whole amounts only when compact', () => {
    expect(formatMoney(fromPesos(1200), { compact: true })).toBe('1.200 CUP');
    expect(formatMoney(cents(1250), { compact: true })).toBe('12,50 CUP');
  });

  it('formats negatives and can omit the code', () => {
    expect(formatMoney(cents(-320), { withCode: false })).toBe('-3,20');
  });

  it('adds, subtracts and multiplies without leaving integers', () => {
    expect(addCents(cents(10), cents(5))).toBe(15);
    expect(subtractCents(fromPesos(420), fromPesos(380))).toBe(4000);
    expect(multiplyCents(fromPesos(260), 3)).toBe(78000);
  });

  it('refuses fractional cents', () => {
    expect(() => cents(1.5)).toThrow(RangeError);
  });

  it("gives an offer's discount as a whole percent of the list price", () => {
    expect(discountPercent(fromPesos(380), fromPesos(420))).toBe(10);
    expect(discountPercent(fromPesos(1200), fromPesos(1350))).toBe(11);
    expect(() => discountPercent(fromPesos(1), cents(0))).toThrow(RangeError);
  });
});

describe('parseMoney', () => {
  it('reads pesos as people type them', () => {
    expect(parseMoney('500')).toBe(50000);
    expect(parseMoney(' 1.870 ')).toBe(187000);
    expect(parseMoney('1870,5')).toBe(187050);
    expect(parseMoney('12.25')).toBe(1225);
    expect(parseMoney('1.000.000,99')).toBe(100000099);
  });

  it('refuses anything else', () => {
    for (const input of ['', '-5', 'abc', '1,234', '1.2.3', '5,']) {
      expect(parseMoney(input)).toBeUndefined();
    }
  });
});
