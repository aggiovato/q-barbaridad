import { describe, expect, it } from 'vitest';
import { businessDay, endOfBusinessDay } from './business-day';

describe('business day', () => {
  it('reads the day in Havana, not in UTC', () => {
    // 2026-12-10 03:30 UTC is still the 9th at 22:30 in Havana (UTC−5).
    expect(businessDay(Date.UTC(2026, 11, 10, 3, 30))).toBe(20261209);
    expect(businessDay(Date.UTC(2026, 11, 10, 5, 0))).toBe(20261210);
  });

  it('follows another zone when the shop sets one', () => {
    expect(businessDay(Date.UTC(2026, 11, 10, 3, 30), 'Europe/Madrid')).toBe(20261210);
  });

  it('ends the business day at local midnight, also when the clocks change', () => {
    // 15:00 in Havana (UTC−5) ends at 00:00 local, 05:00 UTC.
    expect(endOfBusinessDay(Date.UTC(2026, 11, 9, 20, 0))).toBe(Date.UTC(2026, 11, 10, 5, 0));
    // Cuba moves to UTC−4 on 8 March 2026 at 00:00, so the 7th ends at 05:00 UTC.
    expect(endOfBusinessDay(Date.UTC(2026, 2, 7, 18, 0))).toBe(Date.UTC(2026, 2, 8, 5, 0));
    // …and the 8th, a day of 23 hours, at 04:00 UTC.
    expect(endOfBusinessDay(Date.UTC(2026, 2, 8, 18, 0))).toBe(Date.UTC(2026, 2, 9, 4, 0));
  });
});
