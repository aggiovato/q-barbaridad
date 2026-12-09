import { buildPurchase, cashMovement } from '@qb/domain';
import type { CommandOf } from '../push.types';
import type { CommandScope, PushWork } from '../push.work';

/**
 * Goods received: stock in, each product's cost averaged with what it had, and the money out of
 * the till when it was paid from there. The sale price never changes with a purchase.
 */
export function registerPurchase(
  { payload }: CommandOf<'purchase.register'>,
  work: PushWork,
  scope: CommandScope,
) {
  const draft = buildPurchase(
    payload.purchaseId,
    payload.lines.map((line) => {
      const product = work.product(line.productId);
      return {
        product: {
          id: product.id,
          name: product.name,
          unit: product.unit,
          cost: { average: product.averageCost, last: product.lastCost },
          onHand: product.onHand,
        },
        qty: line.qty,
        unitCost: line.unitCost,
      };
    }),
  );
  const cash =
    payload.paidFrom === 'till' && draft.total > 0
      ? cashMovement('purchase', draft.total)
      : undefined;
  work.claimId(payload.purchaseId);

  work.addPurchase(
    {
      id: payload.purchaseId,
      purchasedAt: scope.at,
      supplier: payload.supplier || null,
      paidFrom: payload.paidFrom,
      totalCents: draft.total,
      byUser: scope.user.id,
      deviceId: scope.user.deviceId,
    },
    draft.lines.map((line) => ({
      id: work.newId(),
      purchaseId: payload.purchaseId,
      productId: line.productId,
      nameSnapshot: line.name,
      qtyMilli: line.qty,
      unitCostCents: line.unitCost,
      amountCents: line.amount,
    })),
  );
  work.moveStock(draft.stock, scope);
  for (const { productId, after } of draft.costs) {
    const product = work.product(productId);
    product.averageCost = after.average;
    product.lastCost = after.last;
    work.touch(productId);
    work.priceChange({
      id: work.newId(),
      productId,
      averageCostCents: after.average,
      lastCostCents: after.last,
      priceCents: product.price,
      reason: 'purchase',
      refId: payload.purchaseId,
      effectiveAt: scope.at,
      byUser: scope.user.id,
      deviceId: scope.user.deviceId,
    });
  }
  if (cash) work.moveCash(cash, payload.purchaseId, scope);
}
