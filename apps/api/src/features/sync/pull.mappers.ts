import { photoUrl } from '@qb/contracts';
import type { PulledChanges, PulledRecords, PullView } from './pull.types';
import { closingFromSummary } from './till-summary';

/**
 * Stored rows → what a device keeps, each the whole current row. Costs, the till and the users
 * reach only the roles that may see them.
 */
export function toPulledChanges(
  records: PulledRecords,
  view: PullView,
  publicUrl: string,
): PulledChanges {
  const linesByOrder = Map.groupBy(records.orderLines, (line) => line.orderId);
  const linesBySale = Map.groupBy(records.saleLines, (line) => line.saleId);
  const voidBySale = new Map(records.saleVoids.map((row) => [row.saleId, row]));

  const changes: PulledChanges = {
    categories: records.categories.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      sort: row.sort,
      online: row.online,
    })),
    products: records.products.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      categoryId: row.categoryId,
      sku: row.sku,
      unit: row.unit,
      description: row.description,
      lifecycle: row.lifecycle,
      online: row.online,
      ...(view.costs && { averageCost: row.averageCostCents, lastCost: row.lastCostCents }),
      price: row.priceCents,
      offerPrice: row.offerPriceCents,
      offer: { active: row.offerActive, percent: row.offerPercent },
      onHand: row.stockOnHandMilli,
      reserved: row.reservedMilli,
      // Without a photo the ERP shows the product's illustration.
      imageUrl: row.imageKey === null ? null : photoUrl(publicUrl, row.imageKey, 512),
      artKey: row.artKey,
      rev: row.rev,
    })),
    users: records.users.map((row) => ({
      id: row.id,
      displayName: row.displayName,
      role: row.role,
      disabled: row.disabledAt !== null,
    })),
    orders: records.orders.map((row) => ({
      id: row.id,
      code: row.code,
      status: row.status,
      hold: row.hold,
      fulfilment: row.fulfilment,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      deliveryAddress: row.deliveryAddress,
      note: row.note,
      total: row.totalCents,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      lines: (linesByOrder.get(row.id) ?? []).map((line) => ({
        productId: line.productId,
        name: line.nameSnapshot,
        qty: line.qtyMilli,
        unitPrice: line.unitPriceCents,
        amount: line.amountCents,
      })),
    })),
    sales: records.sales.map((row) => {
      const voided = voidBySale.get(row.id);
      return {
        id: row.id,
        soldAt: row.soldAt,
        day: row.businessDay,
        total: row.totalCents,
        ...(view.costs && { cost: row.costCents }),
        byUser: row.byUser,
        voided: voided ? { reason: voided.reason, at: voided.at } : null,
        lines: (linesBySale.get(row.id) ?? []).map((line) => ({
          productId: line.productId,
          name: line.nameSnapshot,
          qty: line.qtyMilli,
          unitPrice: line.unitPriceCents,
          amount: line.amountCents,
        })),
      };
    }),
    cashDays: records.cashDays.map((row) => ({
      day: row.day,
      opening: row.opening,
      expected: closingFromSummary(row),
      lastCount: row.lastCount,
      closedAt: row.closedAt,
    })),
    ...(records.settings && {
      settings: {
        shopName: records.settings.shopName,
        timeZone: records.settings.timeZone,
        minMarginBp: records.settings.minMarginBp,
        orderHoldMinutes: records.settings.orderHoldMinutes,
        fullDayFee: records.settings.fullDayFeeCents,
        deliveryFee: records.settings.deliveryFeeCents,
      },
    }),
  };
  if (!view.users) delete changes.users;
  if (!view.till) delete changes.cashDays;
  // Only what has rows travels.
  for (const key of ['categories', 'products', 'users', 'orders', 'sales', 'cashDays'] as const) {
    if (changes[key]?.length === 0) delete changes[key];
  }
  return changes;
}
