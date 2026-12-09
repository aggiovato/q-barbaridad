import type { Command } from '@qb/contracts';
import { businessDay } from '@qb/domain';
import { slugify } from '../../lib/slug';
import type { ContextNeeds, PushContext, StateNeeds } from './push.types';

/**
 * What a push must read before applying its commands, worked out from the commands themselves:
 * first what they name, then the products those lead to and the till days they touch.
 */

const unique = <T>(values: Iterable<T>) => [...new Set(values)];

/** When a command counts as having happened: never later than the server's now. */
export const factTime = (command: Command, now: number) => Math.min(command.at, now);

export function contextNeeds(commands: readonly Command[]): ContextNeeds {
  const needs = {
    saleIds: [] as string[],
    orderIds: [] as string[],
    categoryIds: [] as string[],
    factIds: [] as string[],
    skus: [] as string[],
    slugBases: [] as string[],
  };
  for (const { type, payload } of commands) {
    switch (type) {
      case 'sale.register':
      case 'sale.void':
        needs.saleIds.push(payload.saleId);
        break;
      case 'order.transition':
        needs.orderIds.push(payload.orderId);
        break;
      case 'purchase.register':
        needs.factIds.push(payload.purchaseId);
        break;
      case 'stock.count':
      case 'cash.count':
        needs.factIds.push(payload.countId);
        break;
      case 'cash.movement':
        needs.factIds.push(payload.movementId);
        break;
      case 'product.create':
        needs.slugBases.push(slugify(payload.name));
        if (payload.categoryId) needs.categoryIds.push(payload.categoryId);
        if (payload.sku) needs.skus.push(payload.sku);
        break;
      case 'product.edit':
        if (payload.categoryId) needs.categoryIds.push(payload.categoryId);
        if (payload.sku) needs.skus.push(payload.sku);
        break;
      case 'stock.waste':
      case 'product.lifecycle':
        break;
    }
  }
  return {
    commandIds: unique(commands.map((command) => command.id)),
    saleIds: unique(needs.saleIds),
    orderIds: unique(needs.orderIds),
    categoryIds: unique(needs.categoryIds),
    factIds: unique(needs.factIds),
    skus: unique(needs.skus),
    slugBases: unique(needs.slugBases),
  };
}

/** Whether a command may move the till (an order only does when it is collected). */
const movesTill = (command: Command) =>
  command.type === 'sale.register' ||
  command.type === 'sale.void' ||
  command.type === 'cash.movement' ||
  command.type === 'cash.count' ||
  command.type === 'order.transition' ||
  (command.type === 'purchase.register' && command.payload.paidFrom === 'till');

export function stateNeeds(
  commands: readonly Command[],
  context: PushContext,
  now: number,
): StateNeeds {
  const productIds: string[] = [];
  for (const { type, payload } of commands) {
    switch (type) {
      case 'sale.register':
      case 'purchase.register':
        productIds.push(...payload.lines.map((line) => line.productId));
        break;
      case 'sale.void':
        productIds.push(
          ...(context.sales.get(payload.saleId)?.lines.map((line) => line.productId) ?? []),
        );
        break;
      case 'order.transition':
        productIds.push(
          ...(context.orders.get(payload.orderId)?.lines.map((line) => line.productId) ?? []),
        );
        break;
      case 'stock.count':
      case 'stock.waste':
      case 'product.create':
      case 'product.edit':
      case 'product.lifecycle':
        productIds.push(payload.productId);
        break;
      case 'cash.movement':
      case 'cash.count':
        break;
    }
  }
  const timeZone = context.rules.timeZone;
  return {
    productIds: unique(productIds),
    tillDays: unique(
      commands.filter(movesTill).map((command) => businessDay(factTime(command, now), timeZone)),
    ),
  };
}
