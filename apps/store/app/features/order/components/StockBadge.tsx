import { Badge } from '@qb/ui/components';
import { LOW_STOCK, type Product } from '../../catalog';
import { useLineQuantity } from '../order-store';

export interface StockBadgeProps {
  product: Product;
}

/** The product page's stock note, net of what this customer already has in the basket. */
export function StockBadge({ product }: StockBadgeProps) {
  const inBasket = useLineQuantity(product.slug);
  if (product.stock === 0) return <Badge>Agotado</Badge>;
  const left = product.stock - inBasket;
  if (inBasket > 0 && left === 0) return <Badge tone="warning">Tienes todas las unidades</Badge>;
  if (left <= LOW_STOCK) {
    return <Badge tone="warning">{inBasket > 0 ? `Quedan ${left} más` : `Quedan ${left}`}</Badge>;
  }
  return <Badge tone="success">Disponible</Badge>;
}
