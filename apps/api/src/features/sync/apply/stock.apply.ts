import { recount, writeOff } from '@qb/domain';
import type { CommandOf } from '../push.types';
import type { CommandScope, PushWork } from '../push.work';

/** What was on the shelf at the moment it was counted; the stock is rebuilt from the facts. */
export function countStock(
  { payload }: CommandOf<'stock.count'>,
  work: PushWork,
  scope: CommandScope,
) {
  work.product(payload.productId);
  const count = recount(payload.productId, payload.counted, scope.at, payload.note);
  work.claimId(payload.countId);
  work.countStock({
    id: payload.countId,
    productId: count.productId,
    countedMilli: count.counted,
    at: count.at,
    note: count.note ?? null,
    byUser: scope.user.id,
    deviceId: scope.user.deviceId,
  });
}

/** Goods spoiled, broken or lost, always with a reason. */
export function wasteStock(
  { payload }: CommandOf<'stock.waste'>,
  work: PushWork,
  scope: CommandScope,
) {
  work.product(payload.productId);
  work.moveStock([writeOff(payload.productId, payload.qty, payload.reason)], scope);
}
