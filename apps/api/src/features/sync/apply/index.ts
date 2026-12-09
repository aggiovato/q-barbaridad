import type { Command } from '@qb/contracts';
import type { CommandScope, PushWork } from '../push.work';
import { countCash, moveCash } from './cash.apply';
import { transitionOrder } from './order.apply';
import { changeProductLifecycle, createProduct, editProduct } from './product.apply';
import { registerPurchase } from './purchase.apply';
import { registerSale, voidSale } from './sale.apply';
import { countStock, wasteStock } from './stock.apply';

/**
 * Applies one command to the push in memory, or throws why not (a `Rejection` or the domain's
 * `DomainError`). Every applier checks everything before it changes anything, so a refused command
 * leaves no trace.
 */
export function applyCommand(command: Command, work: PushWork, scope: CommandScope): void {
  switch (command.type) {
    case 'sale.register':
      return registerSale(command, work, scope);
    case 'sale.void':
      return voidSale(command, work, scope);
    case 'purchase.register':
      return registerPurchase(command, work, scope);
    case 'stock.count':
      return countStock(command, work, scope);
    case 'stock.waste':
      return wasteStock(command, work, scope);
    case 'product.create':
      return createProduct(command, work, scope);
    case 'product.edit':
      return editProduct(command, work, scope);
    case 'product.lifecycle':
      return changeProductLifecycle(command, work);
    case 'cash.movement':
      return moveCash(command, work, scope);
    case 'cash.count':
      return countCash(command, work, scope);
    case 'order.transition':
      return transitionOrder(command, work, scope);
  }
}
