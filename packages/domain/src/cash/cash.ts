import { DomainError } from '../errors';
import type { Cents } from '../money/money';
import { cents } from '../money/money';

/**
 * The till is one running balance: it is never emptied at night, and change is given from what is
 * in it. Each business day is a session that opens with the balance the previous day closed with
 * and records every cash movement, signed. Sales are cash only.
 */
export const CASH_MOVEMENT_KINDS = [
  'sale', // +, a sale paid in cash
  'void', // −, a voided sale's money back out
  'purchase', // −, goods paid from the till
  'withdrawal', // −, money taken out, always with a reason
  'deposit', // +, money put in
  'correction', // ±, the owner fixing a known mistake, with a reason
] as const;
export type CashMovementKind = (typeof CASH_MOVEMENT_KINDS)[number];

export interface CashMovement {
  kind: CashMovementKind;
  amount: Cents;
  reason?: string;
}

const SIGN: Record<CashMovementKind, 1 | -1 | 0> = {
  sale: 1,
  void: -1,
  purchase: -1,
  withdrawal: -1,
  deposit: 1,
  correction: 0,
};

/**
 * A cash movement with its sign set by its kind, from a positive amount (a correction takes its
 * sign from the amount). Withdrawals and corrections need a reason.
 */
export function cashMovement(kind: CashMovementKind, amount: Cents, reason?: string): CashMovement {
  const sign = SIGN[kind];
  if (sign !== 0 && amount <= 0) {
    throw new DomainError('invalid_amount', `A ${kind} must be a positive amount: ${amount}`);
  }
  if (sign === 0 && amount === 0) throw new DomainError('invalid_amount', 'A correction of 0');
  const why = reason?.trim();
  if ((kind === 'withdrawal' || kind === 'correction') && !why) {
    throw new DomainError('reason_required', `A ${kind} needs a reason`);
  }
  return { kind, amount: sign === 0 ? amount : cents(sign * amount), ...(why && { reason: why }) };
}

/** What should be in the till: the opening balance plus every movement since. */
export const expectedCash = (opening: Cents, movements: readonly CashMovement[]): Cents =>
  cents(movements.reduce<number>((sum, movement) => sum + movement.amount, opening));

export interface CashCount {
  counted: Cents;
  expected: Cents;
  /** Counted minus expected: positive is a surplus, negative a shortfall. */
  difference: Cents;
}

/** A count of the till against what it should hold. Counting again adds a count; none is lost. */
export function countCash(counted: Cents, expected: Cents): CashCount {
  if (counted < 0) throw new DomainError('invalid_amount', `Counted cash is negative: ${counted}`);
  return { counted, expected, difference: cents(counted - expected) };
}

/**
 * The balance a day opens with: what the last count of the previous session found, or, if that
 * day closed without a count, what it expected. The very first day opens at the balance the owner
 * sets once (0 by default).
 */
export const openingBalance = (
  previous: { lastCount?: CashCount; expected: Cents } | undefined,
  initial: Cents = cents(0),
): Cents => (previous ? (previous.lastCount?.counted ?? previous.expected) : initial);
