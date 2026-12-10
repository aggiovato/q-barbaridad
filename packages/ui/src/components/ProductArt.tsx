import { cn } from '../lib/cn';

/**
 * Packshot art in the logo's flat style, generated for the shop's default gallery (real photos
 * can replace it per product later). Each key is served as square WebP with transparency at 256
 * and 512 px at `/art/` from this package's `art/` folder (the `sharedArt` Vite plugin, `@qb/ui/vite`); `sizes` lets the browser pick (cards get the 256 on
 * ordinary screens, the 512 on dense ones). Art is decorative: the product name always sits
 * beside it, so `alt` is empty. Off-screen art loads lazily; pass `priority` for the one image
 * that is the page's largest paint (the product page's main art).
 */
export type ArtKey =
  // Alimentos
  | 'rice'
  | 'beans'
  | 'oil'
  | 'coffee'
  | 'sugar'
  | 'milk-powder'
  | 'pasta'
  | 'flour'
  | 'salt'
  | 'tomato'
  | 'canned-fish'
  | 'crackers'
  | 'soda'
  | 'eggs'
  // Hogar
  | 'detergent'
  | 'dish-soap'
  | 'bleach'
  | 'matches'
  | 'candles'
  | 'sponge'
  | 'trash-bags'
  | 'lightbulb'
  // Aseo
  | 'soap'
  | 'toothpaste'
  | 'shampoo'
  | 'toilet-paper'
  | 'deodorant'
  // Papelería
  | 'notebook'
  | 'pencil'
  | 'pen'
  | 'eraser'
  | 'ruler'
  | 'scissors'
  // Y mucho más
  | 'batteries'
  | 'flashlight'
  // Category defaults and the generic fallback
  | 'cat-alimentos'
  | 'cat-hogar'
  | 'cat-aseo'
  | 'cat-papeleria'
  | 'cat-mas'
  | 'generic';

export function ProductArt({
  art,
  sizes = '160px',
  priority = false,
  shadow = 'full',
  className,
}: {
  art: ArtKey;
  /** The rendered width, as for `<img sizes>`: e.g. `48px` in lists, `(min-width: 768px) 420px, 80vw` for a hero. */
  sizes?: string;
  priority?: boolean;
  /**
   * How the art separates from its ground (white and cream packshots vanish into the mint well
   * without it): `full` adds a soft shadow under the outline; `edge`, for icon sizes, only the
   * outline.
   */
  shadow?: 'full' | 'edge';
  className?: string;
}) {
  return (
    <img
      src={`/art/${art}-256.webp`}
      srcSet={`/art/${art}-256.webp 256w, /art/${art}-512.webp 512w`}
      sizes={sizes}
      width={512}
      height={512}
      alt=""
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      draggable={false}
      // A priority image (the product page's main art) shows the small version, usually cached
      // from the card the customer came from, until the large one decodes: no empty frame while
      // the art morphs in from the card, and a placeholder on slow connections.
      style={priority ? { backgroundImage: `url(/art/${art}-256.webp)` } : undefined}
      className={cn(
        shadow === 'full' ? 'art-shadow' : 'art-edge',
        'block aspect-square object-contain select-none',
        priority && 'bg-contain bg-center bg-no-repeat',
        className,
      )}
    />
  );
}
