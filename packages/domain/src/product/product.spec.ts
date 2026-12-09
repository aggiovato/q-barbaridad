import { describe, expect, it } from 'vitest';
import { units } from '../quantity/quantity';
import { available, changeLifecycle, isSoldOut, needsRecount } from './product';

describe('product', () => {
  it('moves through its lifecycle and never back from nowhere', () => {
    expect(changeLifecycle('active', 'pause')).toBe('paused');
    expect(changeLifecycle('paused', 'resume')).toBe('active');
    expect(changeLifecycle('paused', 'retire')).toBe('retired');
    expect(changeLifecycle('retired', 'reactivate')).toBe('active');
    expect(() => changeLifecycle('active', 'resume')).toThrow(
      expect.objectContaining({ code: 'invalid_transition' }),
    );
    expect(() => changeLifecycle('retired', 'pause')).toThrow();
  });

  it('reads sold out from the stock and what online orders hold', () => {
    expect(available(units(5), units(2))).toBe(3000);
    expect(isSoldOut(units(2), units(2))).toBe(true);
    expect(isSoldOut(units(3), units(2))).toBe(false);
    expect(needsRecount(units(-1))).toBe(true);
  });
});
