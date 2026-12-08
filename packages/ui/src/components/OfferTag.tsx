import { cn } from '../lib/cn';

/**
 * The offer sticker: a scalloped disc (the logo awning's scallops, closed into a ring) in the
 * offer ink, with a stamped inner ring and the discount. It sits a little crooked and, inside a
 * `group` (a product card), straightens and swells on hover. `lg` adds «Oferta» for the product
 * page, where it lands with the stamp. Screen readers hear «10 % de descuento». Layers stack in
 * one grid cell, so the caller is free to position it (`absolute top-1 left-1`). `md` steps down
 * inside a narrow `@container` (a phone card's art well) so it does not cover the product's label.
 */
export function OfferTag({
  percent,
  size = 'md',
  className,
}: {
  percent: number;
  size?: 'md' | 'lg';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'grid place-items-center text-on-promo *:[grid-area:1/1] -rotate-12 transition-[rotate,scale] duration-300 ease-[var(--ease-out)] motion-safe:group-hover:rotate-0 motion-safe:group-hover:scale-110',
        size === 'lg' ? 'size-[5.25rem]' : 'size-11 @[11rem]:size-[3.25rem]',
        className,
      )}
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="size-full overflow-visible drop-shadow-[0_2px_3px_var(--color-shade)]"
      >
        <path
          d="M50.00 8.00A7.44 7.44 0 0 1 64.36 10.53A7.44 7.44 0 0 1 77.00 17.83A7.44 7.44 0 0 1 86.37 29.00A7.44 7.44 0 0 1 91.36 42.71A7.44 7.44 0 0 1 91.36 57.29A7.44 7.44 0 0 1 86.37 71.00A7.44 7.44 0 0 1 77.00 82.17A7.44 7.44 0 0 1 64.36 89.47A7.44 7.44 0 0 1 50.00 92.00A7.44 7.44 0 0 1 35.64 89.47A7.44 7.44 0 0 1 23.00 82.17A7.44 7.44 0 0 1 13.63 71.00A7.44 7.44 0 0 1 8.64 57.29A7.44 7.44 0 0 1 8.64 42.71A7.44 7.44 0 0 1 13.63 29.00A7.44 7.44 0 0 1 23.00 17.83A7.44 7.44 0 0 1 35.64 10.53A7.44 7.44 0 0 1 50.00 8.00Z"
          className="fill-promo"
        />
        <circle
          cx="50"
          cy="50"
          r="33"
          fill="none"
          strokeWidth="1.6"
          strokeDasharray="3 3.2"
          className="stroke-[color-mix(in_oklab,var(--color-on-promo)_45%,transparent)]"
        />
      </svg>
      {/* Positioned so it paints above the disc, whose drop shadow (a filter) makes its own layer. */}
      <span aria-hidden="true" className="relative flex flex-col items-center leading-none">
        {size === 'lg' && (
          <span className="mb-0.5 text-[0.625rem] font-bold tracking-[0.12em] uppercase">
            Oferta
          </span>
        )}
        <span
          className={cn(
            'font-bold tracking-[-0.02em] tabular-nums',
            size === 'lg' ? 'text-[1.375rem]' : 'text-[0.75rem] @[11rem]:text-[0.875rem]',
          )}
        >
          -{percent}%
        </span>
      </span>
      <span className="sr-only">{percent} % de descuento</span>
    </span>
  );
}
