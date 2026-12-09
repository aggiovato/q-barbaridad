import type { Cents, FormatMoneyOptions } from './money.types';
import { CURRENCY_CODE } from './money.types';
/**
 * Money in Cuban pesos (CUP), always held as integer cents. Never use floating point for money:
 * every amount in storage, sync and arithmetic is a `Cents` value. Ported from Caja Clara's
 * `core/money/Money.kt`, which fixes the display format `1.234,56 CUP` (es-ES grouping).
 */

export function cents(value: number): Cents {
  if (!Number.isSafeInteger(value)) throw new RangeError(`Cents must be a safe integer: ${value}`);
  return value as Cents;
}

export const fromPesos = (pesos: number): Cents => cents(pesos * 100);

export const addCents = (a: Cents, b: Cents): Cents => cents(a + b);

export const subtractCents = (a: Cents, b: Cents): Cents => cents(a - b);

export const multiplyCents = (amount: Cents, factor: number): Cents => cents(amount * factor);

/**
 * The discount an offer gives, as a whole percent of the list price (sale 380, list 420 → 10).
 * Rounded to the nearest percent, the precision a price tag shows.
 */
export function discountPercent(price: Cents, listPrice: Cents): number {
  if (listPrice <= 0) throw new RangeError('List price must be positive.');
  return Math.round((1 - price / listPrice) * 100);
}

/** Formats cents as `1.234,56 CUP` (or `1.234 CUP` with `compact` on a whole amount). */
export function formatMoney(amount: Cents, options: FormatMoneyOptions = {}): string {
  const { compact = false, withCode = true } = options;
  const negative = amount < 0;
  const abs = Math.abs(amount);
  const pesos = Math.trunc(abs / 100);
  const rest = abs % 100;
  const grouped = pesos.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const decimals = compact && rest === 0 ? '' : `,${rest.toString().padStart(2, '0')}`;
  const sign = negative ? '-' : '';
  return `${sign}${grouped}${decimals}${withCode ? ` ${CURRENCY_CODE}` : ''}`;
}

/**
 * Reads an amount of pesos typed by people: `500`, `1.870` (dots group thousands), `1870,50` or
 * `12.5` (comma, or a dot followed by one or two digits, marks the cents). Returns undefined for
 * anything else, negatives and empty text included.
 */
export function parseMoney(input: string): Cents | undefined {
  let text = input.trim().replace(/\s/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(text)) text = text.replaceAll('.', '');
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text);
  if (!match) return undefined;
  const [, pesos = '0', rest = ''] = match;
  return cents(Number(pesos) * 100 + Number(rest.padEnd(2, '0')));
}
