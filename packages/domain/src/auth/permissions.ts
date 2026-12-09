/**
 * Who may do what in the ERP. The owner (admin) may do everything; the assistant sells, voids
 * sales, receives purchases and handles online orders, and stays out of the till, prices, the
 * range, reports, users and settings. The ERP hides what a role cannot do; the API enforces it.
 */
export const ROLES = ['owner', 'staff'] as const;
export type Role = (typeof ROLES)[number];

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

const STAFF: ReadonlySet<Action> = new Set<Action>([
  'sale.register',
  'sale.void',
  'purchase.register',
  'order.handle',
]);

export const can = (role: Role, action: Action): boolean => role === 'owner' || STAFF.has(action);
