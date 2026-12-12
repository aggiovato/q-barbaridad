import { ChevronDown } from 'lucide-react';
import { parseMoney, seoDescription, seoTitle } from '@qb/domain';
import { STORE_HOST } from '../products.constants';

export interface SearchPreviewProps {
  name: string;
  slug: string;
  description: string;
  /** The price and offer as typed; what the customer pays is the offer while there is one. */
  price: string;
  offerPrice: string;
  shopName: string;
}

/**
 * How the product could look in a search result, written from its own fields (the store does
 * the same). Folded by default: a rare concern beside the price and the stock.
 */
export function SearchPreview({
  name,
  slug,
  description,
  price: typedPrice,
  offerPrice,
  shopName,
}: SearchPreviewProps) {
  const price = parseMoney(offerPrice) || parseMoney(typedPrice) || undefined;
  const title = seoTitle({ name: name || 'Nombre del producto', shopName });
  const text =
    price === undefined
      ? description.trim() || 'La descripción del producto, o una frase con su precio.'
      : seoDescription({ name: name || 'Producto', description, price, shopName });
  return (
    <details className="group">
      <summary className="flex h-control cursor-pointer list-none items-center justify-between gap-2 rounded-control font-semibold text-accent-text focus-visible:focus-ring [&::-webkit-details-marker]:hidden">
        Cómo puede verse en buscadores
        <ChevronDown
          aria-hidden="true"
          className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="mt-1 grid gap-0.5 rounded-control bg-canvas p-3">
        <span className="truncate text-small text-ink-muted">
          {STORE_HOST} › producto › {slug || '…'}
        </span>
        <span className="text-lead leading-snug font-semibold text-pretty text-accent-text">
          {title}
        </span>
        <span className="line-clamp-3 text-small text-ink">{text}</span>
      </div>
    </details>
  );
}
