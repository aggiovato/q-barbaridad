import { describe, expect, it } from 'vitest';
import { cents } from '../money/money';
import { holdsStock, holdUntil, orderFees, transition } from './order';

const pickup = { fulfilment: 'pickup' as const };
const delivery = { fulfilment: 'delivery' as const };

describe('online orders', () => {
  it('go from placed to ready to picked up or delivered', () => {
    expect(transition({ ...pickup, status: 'placed' }, 'prepare')).toBe('ready');
    expect(transition({ ...pickup, status: 'ready' }, 'pick_up')).toBe('picked_up');
    expect(transition({ ...delivery, status: 'ready' }, 'dispatch')).toBe('out_for_delivery');
    expect(transition({ ...delivery, status: 'out_for_delivery' }, 'deliver')).toBe('delivered');
    expect(transition({ ...delivery, status: 'out_for_delivery' }, 'return')).toBe('ready');
  });

  it('refuses events that do not fit the order', () => {
    const invalid = expect.objectContaining({ code: 'invalid_transition' });
    expect(() => transition({ ...delivery, status: 'ready' }, 'pick_up')).toThrow(invalid);
    expect(() => transition({ ...pickup, status: 'ready' }, 'dispatch')).toThrow(invalid);
    expect(() => transition({ ...pickup, status: 'picked_up' }, 'cancel')).toThrow(invalid);
    expect(() => transition({ ...delivery, status: 'out_for_delivery' }, 'expire')).toThrow(
      invalid,
    );
  });

  it('hold their goods only while open', () => {
    expect(holdsStock('placed')).toBe(true);
    expect(holdsStock('out_for_delivery')).toBe(true);
    expect(holdsStock('expired')).toBe(false);
    expect(holdsStock('picked_up')).toBe(false);
  });

  it('charge for holding all day and for delivery', () => {
    const fees = { fullDay: cents(5000), delivery: cents(15000) };
    expect(orderFees('standard', 'pickup', fees)).toEqual({ hold: 0, delivery: 0 });
    expect(orderFees('full_day', 'delivery', fees)).toEqual({ hold: 5000, delivery: 15000 });
  });

  it('expire three hours after placing, never past closing; all day ends at closing', () => {
    const placed = Date.UTC(2026, 11, 9, 14, 0);
    const closesAt = Date.UTC(2026, 11, 9, 23, 0);
    expect(holdUntil(placed, 'standard', { holdMinutes: 180, closesAt })).toBe(
      Date.UTC(2026, 11, 9, 17, 0),
    );
    expect(
      holdUntil(Date.UTC(2026, 11, 9, 21, 0), 'standard', { holdMinutes: 180, closesAt }),
    ).toBe(closesAt);
    expect(holdUntil(placed, 'full_day', { holdMinutes: 180, closesAt })).toBe(closesAt);
  });
});
