import { describe, expect, it } from 'vitest';
import { can } from './permissions';

describe('permissions', () => {
  it('lets the assistant sell, void, buy and handle orders, and nothing else', () => {
    expect(can('staff', 'sale.register')).toBe(true);
    expect(can('staff', 'sale.void')).toBe(true);
    expect(can('staff', 'purchase.register')).toBe(true);
    expect(can('staff', 'order.handle')).toBe(true);
    expect(can('staff', 'cash.manage')).toBe(false);
    expect(can('staff', 'product.price')).toBe(false);
    expect(can('staff', 'reports.view')).toBe(false);
  });

  it('lets the owner do everything', () => {
    expect(can('owner', 'cash.manage')).toBe(true);
    expect(can('owner', 'users.manage')).toBe(true);
  });
});
