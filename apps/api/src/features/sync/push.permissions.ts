import type { Command } from '@qb/contracts';
import { can, type Action, type Role } from '@qb/domain';

/** What each command does, in the terms of the domain's permissions. */
function actionsFor(command: Command): Action[] {
  switch (command.type) {
    case 'sale.register':
    case 'sale.void':
    case 'purchase.register':
    case 'stock.count':
    case 'stock.waste':
    case 'product.lifecycle':
      return [command.type];
    case 'product.create':
      return ['product.edit', 'product.price'];
    case 'product.edit':
      return 'price' in command.payload ||
        'offer' in command.payload ||
        'offerPrice' in command.payload
        ? ['product.edit', 'product.price']
        : ['product.edit'];
    case 'cash.movement':
    case 'cash.count':
      return ['cash.manage'];
    case 'order.transition':
      return ['order.handle'];
  }
}

/** Whether the role may send the command: every action it involves must be allowed. */
export const mayApply = (role: Role, command: Command) =>
  actionsFor(command).every((action) => can(role, action));
