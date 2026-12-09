import {
  ClipboardList,
  Ellipsis,
  Package,
  ShoppingCart,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  Icon: LucideIcon;
}

/** The ERP's sections, in the order of a working day: sell, the shelf, the store's orders, the till. */
export const NAV: readonly NavItem[] = [
  { to: '/vender', label: 'Vender', Icon: ShoppingCart },
  { to: '/productos', label: 'Productos', Icon: Package },
  { to: '/pedidos', label: 'Pedidos', Icon: ClipboardList },
  { to: '/caja', label: 'Caja', Icon: Wallet },
  { to: '/mas', label: 'Más', Icon: Ellipsis },
];
