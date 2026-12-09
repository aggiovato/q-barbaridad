/** The owner (admin) and the shop assistant. */
export const ROLES = ['owner', 'staff'] as const;

export type Role = (typeof ROLES)[number];

/** Everything the ERP lets someone do, by area. */
export type Action =
  | 'sale.register'
  | 'sale.void'
  | 'purchase.register'
  | 'order.handle'
  | 'stock.count'
  | 'stock.waste'
  | 'product.edit'
  | 'product.price'
  | 'product.lifecycle'
  | 'cash.manage'
  | 'reports.view'
  | 'costs.view'
  | 'users.manage'
  | 'settings.edit';
