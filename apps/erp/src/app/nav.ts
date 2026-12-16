import {
  ClipboardList,
  Ellipsis,
  House,
  Package,
  ShoppingCart,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  Icon: LucideIcon;
  /** A section not built yet: its line and what it will hold («En preparación»). */
  soon?: { lead: string; holds: string };
  /** Off the phone's tab bar (five fit); there the logo leads to it. */
  sideOnly?: boolean;
  /** Shows how many store orders wait. */
  countsOrders?: boolean;
}

/**
 * The ERP's sections, in the order of a working day: the day at a glance, sell, the shelf, the
 * store's orders, the till.
 */
export const NAV: readonly NavItem[] = [
  { to: '/', label: 'Inicio', Icon: House, sideOnly: true },
  { to: '/vender', label: 'Vender', Icon: ShoppingCart },
  { to: '/productos', label: 'Productos', Icon: Package },
  {
    to: '/pedidos',
    label: 'Pedidos',
    Icon: ClipboardList,
    countsOrders: true,
    soon: {
      lead: 'Las reservas de la tienda en línea.',
      holds: 'Los pedidos que llegan de la tienda, para prepararlos y entregarlos.',
    },
  },
  {
    to: '/caja',
    label: 'Caja',
    Icon: Wallet,
    soon: {
      lead: 'El efectivo del día.',
      holds: 'La apertura, las entradas y salidas, los arqueos y el cierre del día.',
    },
  },
  { to: '/mas', label: 'Más', Icon: Ellipsis },
];

/** The five sections of the phone's and tablet's tab bar. */
export const TABS = NAV.filter((item) => !item.sideOnly);
