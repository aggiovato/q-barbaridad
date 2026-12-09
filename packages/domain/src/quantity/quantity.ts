import { cents } from '../money/money';
import { DomainError } from '../errors';
import type { Cents } from '../money/money.types';
import type { Qty, SaleUnit } from './quantity.types';
import { QTY_SCALE } from './quantity.types';

export function qty(value: number): Qty {
  if (!Number.isSafeInteger(value)) throw new RangeError(`Qty must be a safe integer: ${value}`);
  return value as Qty;
}

/** Whole units (packs, pounds…) as a quantity: 2 → 2000. */
export const units = (count: number): Qty => qty(Math.round(count * QTY_SCALE));

/**
 * Whether a quantity can be sold in this unit: positive, whole for packs, and at most three
 * decimals (one gram, one millilitre) for loose goods, which the integer type already ensures.
 */
export const isSellableQty = (amount: Qty, unit: SaleUnit): boolean =>
  amount > 0 && (unit !== 'u' || amount % QTY_SCALE === 0);

export function assertSellableQty(amount: Qty, unit: SaleUnit): void {
  if (!isSellableQty(amount, unit)) {
    throw new DomainError('invalid_quantity', `Not a sellable quantity in ${unit}: ${amount}`);
  }
}

/**
 * What a quantity costs at a price per unit, rounded to the cent, half up (1,5 lb at 2,35 CUP/lb
 * = 3,525 → 3,53 CUP). Integer arithmetic only; negative amounts round symmetrically.
 */
export function lineAmount(pricePerUnit: Cents, amount: Qty): Cents {
  const product = pricePerUnit * amount;
  const rounded = Math.floor((Math.abs(product) + QTY_SCALE / 2) / QTY_SCALE);
  return cents(product < 0 ? -rounded : rounded);
}

/**
 * Reads a quantity typed by people: comma or dot decimals, up to three of them (`1,5`, `0.250`,
 * `2`). Returns undefined for anything else, including negatives and empty text.
 */
export function parseQty(input: string): Qty | undefined {
  const match = /^(\d+)(?:[.,](\d{1,3}))?$/.exec(input.trim());
  if (!match) return undefined;
  const [, whole = '0', fraction = ''] = match;
  return qty(Number(whole) * QTY_SCALE + Number(fraction.padEnd(3, '0')));
}

const UNIT_LABEL: Record<SaleUnit, string> = { u: 'u', lb: 'lb', kg: 'kg', l: 'l' };

/** `2 u`, `1,5 lb`, `0,25 kg`: es decimals, no trailing zeros. */
export function formatQty(amount: Qty, unit: SaleUnit): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const whole = Math.trunc(abs / QTY_SCALE);
  const fraction = (abs % QTY_SCALE).toString().padStart(3, '0').replace(/0+$/, '');
  return `${sign}${whole}${fraction ? `,${fraction}` : ''} ${UNIT_LABEL[unit]}`;
}
