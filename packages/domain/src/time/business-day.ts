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
