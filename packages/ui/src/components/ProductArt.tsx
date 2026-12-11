import { cn } from '../lib/cn';

/**
 * Packshot art in the logo's flat style, generated for the shop's default gallery (real photos
 * can replace it per product later). Each key is served as square WebP with transparency at 256
 * and 512 px at `/art/` from this package's `art/` folder (the `sharedArt` Vite plugin, `@qb/ui/vite`); `sizes` lets the browser pick (cards get the 256 on
 * ordinary screens, the 512 on dense ones). Art is decorative: the product name always sits
 * beside it, so `alt` is empty. Off-screen art loads lazily; pass `priority` for the one image
 * that is the page's largest paint (the product page's main art).
 */
/**
 * The shared gallery: every product illustration with its name in Spanish, grouped as the
 * store's categories are. The ERP offers it as a product's image while there is no photo.
 */
export const ART_GALLERY = [
  {
    group: 'Alimentos',
    items: [
      { key: 'rice', name: 'Arroz' },
      { key: 'beans', name: 'Frijoles' },
      { key: 'oil', name: 'Aceite' },
      { key: 'coffee', name: 'Café' },
      { key: 'sugar', name: 'Azúcar' },
      { key: 'milk-powder', name: 'Leche en polvo' },
      { key: 'pasta', name: 'Pasta' },
      { key: 'flour', name: 'Harina' },
      { key: 'salt', name: 'Sal' },
      { key: 'tomato', name: 'Puré de tomate' },
      { key: 'canned-fish', name: 'Pescado en lata' },
      { key: 'crackers', name: 'Galletas' },
      { key: 'soda', name: 'Refresco' },
      { key: 'eggs', name: 'Huevos' },
    ],
  },
  {
    group: 'Hogar',
    items: [
      { key: 'detergent', name: 'Detergente' },
      { key: 'dish-soap', name: 'Lavaplatos' },
      { key: 'bleach', name: 'Cloro' },
      { key: 'matches', name: 'Fósforos' },
      { key: 'candles', name: 'Velas' },
      { key: 'sponge', name: 'Esponja' },
      { key: 'trash-bags', name: 'Bolsas de basura' },
      { key: 'lightbulb', name: 'Bombillo' },
    ],
  },
  {
    group: 'Aseo',
    items: [
      { key: 'soap', name: 'Jabón' },
      { key: 'toothpaste', name: 'Pasta dental' },
      { key: 'shampoo', name: 'Champú' },
      { key: 'toilet-paper', name: 'Papel higiénico' },
      { key: 'deodorant', name: 'Desodorante' },
    ],
  },
  {
    group: 'Papelería',
    items: [
      { key: 'notebook', name: 'Libreta' },
      { key: 'pencil', name: 'Lápiz' },
      { key: 'pen', name: 'Bolígrafo' },
      { key: 'eraser', name: 'Goma de borrar' },
      { key: 'ruler', name: 'Regla' },
      { key: 'scissors', name: 'Tijeras' },
    ],
  },
  {
    group: 'Y mucho más',
    items: [
      { key: 'batteries', name: 'Pilas' },
      { key: 'flashlight', name: 'Linterna' },
    ],
  },
] as const;

/** The art that stands for a whole category, and the generic bag for anything else. */
const CATEGORY_ART = [
  'cat-alimentos',
  'cat-hogar',
  'cat-aseo',
  'cat-papeleria',
  'cat-mas',
] as const;

export type ArtKey =
  (typeof ART_GALLERY)[number]['items'][number]['key'] | (typeof CATEGORY_ART)[number] | 'generic';

const KEYS: ReadonlySet<string> = new Set<string>([
  ...ART_GALLERY.flatMap(({ items }) => items.map(({ key }) => key)),
  ...CATEGORY_ART,
  'generic',
]);

export const isArtKey = (value: string): value is ArtKey => KEYS.has(value);

/**
 * What a product shows: its own illustration, else its category's, else the generic bag. A key
 * the gallery no longer has (data from elsewhere) falls back the same way.
 */
export function productArt(artKey: string | null, categorySlug?: string | null): ArtKey {
  if (artKey && isArtKey(artKey)) return artKey;
  const category = `cat-${categorySlug ?? ''}`;
  return isArtKey(category) ? category : 'generic';
}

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
