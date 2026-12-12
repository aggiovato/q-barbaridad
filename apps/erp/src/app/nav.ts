import {
  ClipboardList,
  Ellipsis,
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
}

/** The ERP's sections, in the order of a working day: sell, the shelf, the store's orders, the till. */
export const NAV: readonly NavItem[] = [
  { to: '/vender', label: 'Vender', Icon: ShoppingCart },
  { to: '/productos', label: 'Productos', Icon: Package },
  {
    to: '/pedidos',
    label: 'Pedidos',
    Icon: ClipboardList,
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
