import { buildSale, cashMovement, saleStock, voidSaleStock } from '@qb/domain';
import { Rejection } from '../push.rejection';
import type { CommandOf } from '../push.types';
import type { CommandScope, PushWork } from '../push.work';

/**
 * A sale at the counter, at the prices the device charged: the money in the till is what the
 * customer paid. The cost recorded is the average cost as the server has it now.
 */
export function registerSale(
  { payload }: CommandOf<'sale.register'>,
  work: PushWork,
  scope: CommandScope,
) {
  if (work.sale(payload.saleId)) {
    throw new Rejection('already_exists', `Sale ${payload.saleId} exists`);
  }
  const draft = buildSale(
    payload.lines.map((line) => ({
      product: { ...work.product(line.productId), price: line.unitPrice },
      qty: line.qty,
    })),
  );
  const cash = draft.total > 0 ? cashMovement('sale', draft.total) : undefined;

  const day = work.tillDay(work.dayOf(scope.at), scope.at);
  work.addSale(
    { id: payload.saleId, lines: draft.lines, total: draft.total, voided: false },
    {
      id: payload.saleId,
      soldAt: scope.at,
      businessDay: day.day,
      totalCents: draft.total,
      costCents: draft.cost,
      byUser: scope.user.id,
      deviceId: scope.user.deviceId,
    },
    draft.lines.map((line) => ({
      id: work.newId(),
      saleId: payload.saleId,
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
  work.moveStock(saleStock(payload.saleId, draft.lines), scope);
  if (cash) work.moveCash(cash, payload.saleId, scope);
}

/** A void puts the goods back and the money out of the till, on the day it is voided. */
export function voidSale({ payload }: CommandOf<'sale.void'>, work: PushWork, scope: CommandScope) {
  const sale = work.sale(payload.saleId);
  if (!sale) throw new Rejection('not_found', `No sale ${payload.saleId}`);
  const goodsBack = voidSaleStock(sale.id, sale.lines, payload.reason, sale.voided);
  const cash = sale.total > 0 ? cashMovement('void', sale.total) : undefined;
  for (const line of sale.lines) work.product(line.productId);

  work.voidSale(sale, {
    id: work.newId(),
    saleId: sale.id,
    reason: payload.reason,
    at: scope.at,
    byUser: scope.user.id,
    deviceId: scope.user.deviceId,
  });
  work.moveStock(goodsBack, scope);
  if (cash) work.moveCash(cash, sale.id, scope);
}
