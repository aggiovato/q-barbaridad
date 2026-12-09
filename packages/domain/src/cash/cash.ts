import { DomainError } from '../errors';
import { cents } from '../money/money';
import type { Cents } from '../money/money.types';
import type { CashCount, CashMovement, CashMovementKind } from './cash.types';

/**
 * The till is one running balance: it is never emptied at night, and change is given from what is
 * in it. Each business day is a session that opens with the balance the previous day closed with
 * and records every cash movement, signed. Sales are cash only.
 *
 * A count is a timed fact, like a stock count: what the till held at that moment. What the till
 * holds is the latest count plus every movement after it (or the opening plus every movement,
 * before the first count). Devices sync late and in any order, so a sale made after a count still
 * counts, whenever it arrives.
 */

type TimedMovement = Pick<CashMovement, 'amount'> & { at: number };
type TimedCount = { counted: Cents; at: number };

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

/**
 * What the till holds after a day's facts: its latest count plus every movement after it, or the
 * opening balance plus every movement when nobody counted. A movement at the count's moment was
 * already in the till when it was counted.
 */
export function tillBalance(
  opening: Cents,
  movements: readonly TimedMovement[],
  counts: readonly TimedCount[] = [],
): Cents {
  const last = counts.reduce<TimedCount | undefined>(
    (latest, count) => (!latest || count.at > latest.at ? count : latest),
    undefined,
  );
  const since = movements.filter((movement) => !last || movement.at > last.at);
  return cents(
    since.reduce<number>((sum, movement) => sum + movement.amount, last?.counted ?? opening),
  );
}

/** A count of the till against what it should hold. Counting again adds a count; none is lost. */
export function countCash(counted: Cents, expected: Cents): CashCount {
  if (counted < 0) throw new DomainError('invalid_amount', `Counted cash is negative: ${counted}`);
  return { counted, expected, difference: cents(counted - expected) };
}

/**
 * The balance a day opens with: what the previous session closed with (its `tillBalance`). The
 * very first day opens at the balance the owner sets once (0 by default).
 */
export const openingBalance = (
  previousClosing: Cents | undefined,
  initial: Cents = cents(0),
): Cents => previousClosing ?? initial;
