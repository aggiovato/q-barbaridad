import { describe, expect, it } from 'vitest';
import {
  nextOrderCode,
  normalizeOrderCode,
  ORDER_CODE_CAPACITY,
  orderCode,
  orderSequence,
} from './order-code';

describe('order codes', () => {
  it('writes the digits first, then moves the letter series on', () => {
    expect(orderCode(0)).toBe('QB_0000AA');
    expect(orderCode(1)).toBe('QB_0001AA');
    expect(orderCode(9999)).toBe('QB_9999AA');
    expect(orderCode(10_000)).toBe('QB_0000AB');
    expect(orderCode(26 * 10_000)).toBe('QB_0000BA');
    expect(orderCode(ORDER_CODE_CAPACITY - 1)).toBe('QB_9999ZZ');
  });

  it('refuses sequences the format cannot hold', () => {
    expect(() => orderCode(-1)).toThrow(RangeError);
    expect(() => orderCode(1.5)).toThrow(RangeError);
    expect(() => orderCode(ORDER_CODE_CAPACITY)).toThrow(RangeError);
  });

  it('reads a code back to its sequence', () => {
    for (const sequence of [0, 1, 9999, 10_000, 123_456, ORDER_CODE_CAPACITY - 1]) {
      expect(orderSequence(orderCode(sequence))).toBe(sequence);
    }
    expect(orderSequence('2111')).toBeUndefined();
    expect(orderSequence('qb_0001aa')).toBeUndefined();
  });

  it('accepts a code as people type it', () => {
    expect(normalizeOrderCode('qb_0001aa')).toBe('QB_0001AA');
    expect(normalizeOrderCode(' QB 0001 AB ')).toBe('QB_0001AB');
    expect(normalizeOrderCode('0042-zz')).toBe('QB_0042ZZ');
    expect(normalizeOrderCode('QB0042ZZ')).toBe('QB_0042ZZ');
    expect(normalizeOrderCode('12')).toBeUndefined();
    expect(normalizeOrderCode('QB_001AA')).toBeUndefined();
    expect(normalizeOrderCode('QB_0001A1')).toBeUndefined();
  });

  it('issues the next code in order, ignoring anything that is not one', () => {
    expect(nextOrderCode([])).toBe('QB_0001AA');
    expect(nextOrderCode(['2111', 'QB_0007AA', 'QB_0003AA'])).toBe('QB_0008AA');
    expect(nextOrderCode(['QB_9999AA'])).toBe('QB_0000AB');
  });
});
