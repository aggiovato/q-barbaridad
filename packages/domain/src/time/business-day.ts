/**
 * The shop's calendar day for an instant, as the number YYYYMMDD, in the shop's time zone rather
 * than the device's: a sale at 23:30 in Havana belongs to that day wherever the phone's clock is
 * set. The zone comes from the shop settings; Havana is the default.
 */
export type BusinessDay = number & { readonly __brand: 'BusinessDay' };

export const SHOP_TIME_ZONE = 'America/Havana';

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

export function businessDay(at: Date | number, timeZone = SHOP_TIME_ZONE): BusinessDay {
  const parts = formatterFor(timeZone).formatToParts(at);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((each) => each.type === type)?.value);
  return (part('year') * 10_000 + part('month') * 100 + part('day')) as BusinessDay;
}

const HOUR = 3_600_000;

/**
 * The first instant of the next business day: where a hold «until closing» ends while the shop's
 * hours are still to be set. Daylight saving can move local midnight by an hour, so the guess from
 * the local time of day is checked and nudged.
 */
export function endOfBusinessDay(at: number, timeZone = SHOP_TIME_ZONE): number {
  const day = businessDay(at, timeZone);
  const local = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(local.find((each) => each.type === type)?.value);
  const sinceMidnight =
    (part('hour') * 3600 + part('minute') * 60 + part('second')) * 1000 + (at % 1000);
  let next = at - sinceMidnight + 24 * HOUR;
  if (businessDay(next - 1, timeZone) !== day) next -= HOUR;
  else if (businessDay(next, timeZone) === day) next += HOUR;
  return next;
}
