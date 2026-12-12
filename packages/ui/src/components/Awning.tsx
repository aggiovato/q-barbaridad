import { cn } from '../lib/cn';

/** The widest screen the awning covers; the SVG clips what lies beyond its own width. */
const SPAN = 2560;

/** Band height above the scallops. */
const BAND = 10;

/**
 * The shop's awning from the logo: alternating teal and orange stripes ending in scallops. Purely
 * decorative; it marks the storefront under the header and the brand banners.
 *
 * Drawn as plain paths, not a `<pattern>`: on phones' fractional pixel ratios a pattern's tile
 * seams and a band drawn apart from its scallop left hairlines of the page between the parts. Each
 * stripe is one closed shape (band and scallop together), and the orange band runs underneath the
 * whole width, so no edge between two colours can let the page show through.
 */
export function Awning({ className, stripe = 56 }: { className?: string; stripe?: number }) {
  const r = stripe / 2;
  const shape = (x: number) => `M${x} 0h${stripe}v${BAND}a${r} ${r} 0 0 1-${stripe} 0z`;
  const stripes = (first: number) =>
    Array.from({ length: Math.ceil(SPAN / stripe / 2) }, (_, i) =>
      shape((first + i * 2) * stripe),
    ).join('');
  return (
    <svg
      className={cn('block w-full', className)}
      height={r + BAND}
      aria-hidden="true"
      focusable="false"
    >
      <rect width={SPAN} height={BAND} fill="var(--color-promo)" />
      <path d={stripes(0)} fill="var(--color-promo)" />
      <path d={stripes(1)} fill="var(--color-accent)" />
    </svg>
  );
}

/**
 * The awning as a header's edge: shallower stripes on phones (32 px), wider from 640 px (48 px),
 * hanging from the bottom of the element it sits in (which must be `relative`).
 */
export function AwningEdge() {
  return (
    <>
      <Awning className="absolute top-full sm:hidden" stripe={32} />
      <Awning className="absolute top-full hidden sm:block" stripe={48} />
    </>
  );
}
