import type { Cents } from '../money/money.types';

/** What moves money in or out of the till, and the sign each kind carries. */
export const CASH_MOVEMENT_KINDS = [
  'sale', // +, a sale paid in cash
  'void', // −, a voided sale's money back out
  'purchase', // −, goods paid from the till
  'withdrawal', // −, money taken out, always with a reason
  'deposit', // +, money put in
  'correction', // ±, the owner fixing a known mistake, with a reason
] as const;

export type CashMovementKind = (typeof CASH_MOVEMENT_KINDS)[number];

/** A movement of the till, signed: money in is positive, money out negative. */
export interface CashMovement {
  kind: CashMovementKind;
  amount: Cents;
  reason?: string;
}

/** What a count of the till found against what it should hold. */
export interface CashCount {
  counted: Cents;
  expected: Cents;
  /** Counted minus expected: positive is a surplus, negative a shortfall. */
  difference: Cents;
}
