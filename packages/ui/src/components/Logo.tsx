import { cn } from '../lib/cn';

/**
 * Q'Barbaridad logo. PROVISIONAL: drawn from the raster reference (docs/brand/logo-reference.png)
 * until the owner delivers the vector. `mark` is the reduced version for small sizes (≤ 32 px): ring,
 * tail and awning only, no goods or rays. The wordmark is set in Barlow until the script lettering
 * is vectorised.
 */
export interface LogoProps {
  variant?: 'full' | 'mark' | 'wordmark';
  className?: string;
  /** Accessible name; the mark is decorative when the wordmark is beside it. */
  title?: string;
  /** `inverse` sets the logo on dark teal: ring and lettering in `currentColor`, orange accents. */
  tone?: 'default' | 'inverse';
  /** Draw the goods and rays. Off for small sizes, where the reduced mark reads better. */
  detailed?: boolean;
}

export function LogoMark({
  detailed = true,
  inverse = false,
  className,
}: {
  detailed?: boolean;
  inverse?: boolean;
  className?: string;
}) {
  const ring = inverse ? 'currentColor' : 'var(--color-accent)';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      {detailed && (
        <g stroke="var(--color-promo)" strokeWidth="3" strokeLinecap="round">
          <path d="M32 2.5v4.5M20 5.5l2.2 4M44 5.5l-2.2 4M11 12l3.4 2.8M53 12l-3.4 2.8" />
        </g>
      )}
      <circle cx="32" cy="33" r="21" fill="none" stroke={ring} strokeWidth="6" />
      <path
        d="M45 48c4 6 10 10 17 9"
        fill="none"
        stroke={ring}
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Awning: alternating stripes over a scalloped edge. */}
      <path d="M19 22h26l3 7H16z" fill="var(--color-promo)" />
      <path d="M24 22h4l-1 7h-5zM36 22h4l2 7h-5z" fill="var(--color-accent)" />
      <path
        d="M16 29a4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0z"
        fill="var(--color-promo)"
      />
      {detailed && (
        <>
          <rect
            x="22"
            y="34"
            width="5"
            height="7"
            rx="1"
            fill="var(--color-accent)"
            opacity="0.55"
          />
          <rect x="29" y="32" width="5" height="9" rx="1" fill="var(--color-promo)" />
          <rect x="36" y="33" width="5" height="8" rx="1" fill="var(--color-accent)" />
          <path d="M19 41h26l-3 8H22z" fill="var(--color-accent)" />
        </>
      )}
    </svg>
  );
}

export function Logo({
  variant = 'full',
  className,
  title = "Q'Barbaridad",
  tone = 'default',
  detailed = true,
}: LogoProps) {
  const inverse = tone === 'inverse';
  if (variant === 'mark') {
    return (
      <span role="img" aria-label={title} className={cn('inline-flex', className)}>
        <LogoMark detailed={false} inverse={inverse} className="size-full" />
      </span>
    );
  }
  const wordmark = (
    <span
      className={cn('font-bold tracking-[-0.01em]', inverse ? 'text-current' : 'text-ink-strong')}
    >
      <span className={inverse ? 'text-current' : 'text-accent'}>Q</span>
      <span className={'text-promo'}>’</span>
      Barbaridad
    </span>
  );
  if (variant === 'wordmark') return <span className={className}>{wordmark}</span>;
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark detailed={detailed} inverse={inverse} className="h-[1.6em] w-auto shrink-0" />
      {wordmark}
    </span>
  );
}
