import { cn, ProductArt, productArt } from '@qb/ui/components';
import type { PhotoSource } from '../hooks/use-photos';

export interface ProductImageProps {
  /** The product's photo, if it has one. */
  photo: PhotoSource | undefined;
  /** Without a photo: its illustration, else its category's. */
  artKey: string | null;
  categorySlug: string | undefined;
  /** The width it is drawn at, so the browser picks the small or large photo. */
  sizes: string;
  /** The illustration's shadow: `edge` at icon sizes. */
  shadow?: 'full' | 'edge';
  className?: string;
}

/**
 * A product's picture: its photo, square and cropped to fill, or its illustration. Decorative
 * (the name is always beside it).
 */
export function ProductImage({
  photo,
  artKey,
  categorySlug,
  sizes,
  shadow,
  className,
}: ProductImageProps) {
  if (!photo) {
    return (
      <ProductArt
        art={productArt(artKey, categorySlug)}
        sizes={sizes}
        shadow={shadow}
        className={className}
      />
    );
  }
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      alt=""
      // With CORS, the service worker can keep it for offline use.
      crossOrigin="anonymous"
      loading="lazy"
      decoding="async"
      className={cn('aspect-square rounded-control object-cover', className)}
    />
  );
}
