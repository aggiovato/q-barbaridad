/**
 * Order codes: `QB_` + four digits + a two-letter series, as in `QB_0001AA`.
 *
 * A code is a sequence number written out: the digits run first and the series moves on when they
 * roll over (QB_9999AA → QB_0000AB), so codes come in order and there are 6 760 000 of them. The
 * sequence is the source of truth; whoever issues codes keeps a counter and writes it with
 * `orderCode`. That is the API's job (a D1 counter) once it exists; until then the store numbers its
 * demo reservations on the device with `nextOrderCode`.
 */

const PREFIX = 'QB_';
const DIGITS = 10_000;
const LETTERS = 26;
const A = 'A'.charCodeAt(0);

/** How many codes the format holds: 10 000 numbers in each of 676 series. */
export const ORDER_CODE_CAPACITY = DIGITS * LETTERS * LETTERS;

/** The first code issued. Sequence 0 (`QB_0000AA`) is left out: «0000» reads as no order. */
export const FIRST_ORDER_SEQUENCE = 1;

const CANONICAL = /^QB_(\d{4})([A-Z])([A-Z])$/;

/** Writes a sequence as its code. Throws outside 0…capacity − 1. */
export function orderCode(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 0 || sequence >= ORDER_CODE_CAPACITY) {
    throw new RangeError(`Order sequence out of range: ${sequence}`);
  }
  const series = Math.floor(sequence / DIGITS);
  const digits = String(sequence % DIGITS).padStart(4, '0');
  const first = String.fromCharCode(A + Math.floor(series / LETTERS));
  const second = String.fromCharCode(A + (series % LETTERS));
  return `${PREFIX}${digits}${first}${second}`;
}

/** The sequence a canonical code stands for, or undefined if it is not one. */
export function orderSequence(code: string): number | undefined {
  const match = CANONICAL.exec(code);
  if (!match) return undefined;
  const [, digits = '', first = '', second = ''] = match;
  const series = (first.charCodeAt(0) - A) * LETTERS + (second.charCodeAt(0) - A);
  return series * DIGITS + Number(digits);
}

/**
 * Reads a code as people type it: any case, with or without `QB`, with spaces, dashes or
 * underscores in between (`qb 0001 aa`, `0001-AA`). Returns the canonical code or undefined.
 */
export function normalizeOrderCode(input: string): string | undefined {
  const compact = input.toUpperCase().replace(/[\s_-]/g, '');
  const match = /^(?:QB)?(\d{4})([A-Z]{2})$/.exec(compact);
  return match ? `${PREFIX}${match[1]}${match[2]}` : undefined;
}

/** The code after the highest of `codes` (other strings are ignored), or the first code. */
export function nextOrderCode(codes: Iterable<string>): string {
  let last = FIRST_ORDER_SEQUENCE - 1;
  for (const code of codes) {
    const sequence = orderSequence(code);
    if (sequence !== undefined && sequence > last) last = sequence;
  }
  return orderCode(last + 1);
}
