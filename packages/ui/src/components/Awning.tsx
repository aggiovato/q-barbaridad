import { cn } from '../lib/cn';

/**
 * The shop's awning from the logo: alternating teal and orange stripes ending in scallops. Purely
 * decorative; it marks the storefront under the header and the brand banners.
 */
export function Awning({ className, stripe = 56 }: { className?: string; stripe?: number }) {
  const id = `awning-${stripe}`;
  const width = stripe * 2;
  const r = stripe / 2;
  return (
    <svg
      className={cn('block w-full', className)}
      height={r + 10}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id={id} width={width} height={r + 10} patternUnits="userSpaceOnUse">
          <rect width={stripe} height="10" fill="var(--color-promo)" />
          <rect x={stripe} width={stripe} height="10" fill="var(--color-accent)" />
          <path d={`M0 10h${stripe}v0a${r} ${r} 0 0 1-${stripe} 0z`} fill="var(--color-promo)" />
          <path
            d={`M${stripe} 10h${stripe}v0a${r} ${r} 0 0 1-${stripe} 0z`}
            fill="var(--color-accent)"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
