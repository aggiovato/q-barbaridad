import { cashMovement, countCash as countTill } from '@qb/domain';
import type { CommandOf } from '../push.types';
import type { CommandScope, PushWork } from '../push.work';

/** Money the owner takes out, puts in or corrects, on the day it happened. */
export function moveCash(
  { payload }: CommandOf<'cash.movement'>,
  work: PushWork,
  scope: CommandScope,
) {
  const movement = cashMovement(payload.kind, payload.amount, payload.reason);
  work.claimId(payload.movementId);
  work.moveCash(movement, null, scope, payload.movementId);
}

/**
 * A count of the till: what it held at that moment, against what the facts known now say it
 * should have held then.
 */
export function countCash(
  { payload }: CommandOf<'cash.count'>,
  work: PushWork,
  scope: CommandScope,
) {
  work.claimId(payload.countId);
  const day = work.tillDay(work.dayOf(scope.at), scope.at);
  const count = countTill(payload.counted, work.expectedCash(day, scope.at));
  work.countCash(day, {
    id: payload.countId,
    businessDay: day.day,
    countedCents: count.counted,
    expectedCents: count.expected,
    note: payload.note || null,
    at: scope.at,
    byUser: scope.user.id,
  });
}
