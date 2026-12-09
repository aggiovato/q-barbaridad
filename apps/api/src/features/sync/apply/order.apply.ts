import { buildSale, cashMovement, holdsStock, qty, saleStock, transition } from '@qb/domain';
import type { CommandOf } from '../push.types';
import type { CommandScope, PushWork } from '../push.work';

/**
 * Staff move an online order along. Collected (picked up or delivered), it becomes an ordinary
 * sale at the prices it was placed at; collected, cancelled or expired, it frees what it held.
 */
export function transitionOrder(
  { payload }: CommandOf<'order.transition'>,
  work: PushWork,
  scope: CommandScope,
) {
  const order = work.order(payload.orderId);
  const status = transition(order, payload.event);
  const collected = status === 'picked_up' || status === 'delivered';
  const lines = order.lines.map((line) => ({ line, product: work.product(line.productId) }));
  const draft = collected
    ? buildSale(
        lines.map(({ line, product }) => ({
          product: { ...product, name: line.name, price: line.unitPrice },
          qty: line.qty,
        })),
      )
    : undefined;
  // The customer pays the whole order, fees included: that is what goes into the till.
  const cash = draft && order.total > 0 ? cashMovement('sale', order.total) : undefined;

  const saleId = draft ? work.newId() : null;
  if (draft && saleId) {
    const day = work.tillDay(work.dayOf(scope.at), scope.at);
    work.addSale(
      { id: saleId, lines: draft.lines, total: draft.total, voided: false },
      {
        id: saleId,
        soldAt: scope.at,
        businessDay: day.day,
        totalCents: draft.total,
        costCents: draft.cost,
        orderId: order.id,
        byUser: scope.user.id,
        deviceId: scope.user.deviceId,
      },
      draft.lines.map((line) => ({
        id: work.newId(),
        saleId,
        productId: line.productId,
        nameSnapshot: line.name,
        unit: line.unit,
        qtyMilli: line.qty,
        unitPriceCents: line.unitPrice,
        unitCostCents: line.unitCost,
        amountCents: line.amount,
        costCents: line.cost,
      })),
    );
    work.moveStock(saleStock(saleId, draft.lines), scope);
    if (cash) work.moveCash(cash, saleId, scope);
  }
  if (holdsStock(order.status) && !holdsStock(status)) {
    for (const { line, product } of lines) {
      product.reserved = qty(Math.max(0, product.reserved - line.qty));
      work.touch(product.id);
    }
  }
  order.status = status;
  work.updateOrder({ id: order.id, status, saleId, rev: order.rev });
}
