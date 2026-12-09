import { describe, expect, it } from 'vitest';
import { businessDay } from './business-day';

describe('business day', () => {
  it('reads the day in Havana, not in UTC', () => {
    // 2026-12-10 03:30 UTC is still the 9th at 22:30 in Havana (UTC−5).
    expect(businessDay(Date.UTC(2026, 11, 10, 3, 30))).toBe(20261209);
    expect(businessDay(Date.UTC(2026, 11, 10, 5, 0))).toBe(20261210);
  });

  it('follows another zone when the shop sets one', () => {
    expect(businessDay(Date.UTC(2026, 11, 10, 3, 30), 'Europe/Madrid')).toBe(20261210);
  });
});
