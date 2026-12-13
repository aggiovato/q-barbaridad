import { cn, ProductArt } from '@qb/ui/components';
import type { Product } from '../data/catalog';

export interface ProductPictureProps {
  product: Pick<Product, 'art' | 'photo'>;
  /** The width it is drawn at, so the browser picks the small or large photo. */
  sizes: string;
  /** The first image of the page: fetched at once. */
  priority?: boolean;
  /** Dimmed, for a product sold out. */
  dim?: boolean;
  /** How the illustration sits in its well (a photo always fills it). */
  artClassName?: string;
}

/**
 * A product's picture in its well: its photo, filling the well, or its illustrated packshot.
 * Decorative (the name is always beside it).
 */
export function ProductPicture({
  product,
  sizes,
  priority,
  dim,
  artClassName,
}: ProductPictureProps) {
  const dimmed = dim && 'opacity-45 grayscale';
  if (!product.photo) {
    return (
      <ProductArt
        art={product.art}
        sizes={sizes}
        priority={priority}
        className={cn(artClassName, dimmed)}
      />
    );
  }
  return (
    <img
      src={product.photo.src}
      srcSet={product.photo.srcSet}
      sizes={sizes}
      alt=""
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={cn('absolute inset-0 size-full rounded-[inherit] object-cover', dimmed)}
    />
  );
}
