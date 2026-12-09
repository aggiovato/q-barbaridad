import horizontal from '../brand/logo-horizontal.svg?url';
import horizontalInverse from '../brand/logo-horizontal-inverse.svg?url';
import { cn } from '../lib/cn';

export interface LogoProps {
  /**
   * `default` is the colour logo, swapped for the white one in the dark theme; `inverse` is always
   * the white one, for dark teal (`bg-chrome`).
   */
  tone?: 'default' | 'inverse';
  /** Must set the height (`h-9`); the width follows the logo's 3.53:1 proportion. */
  className: string;
  /** Empty when something around it already names it (a link labelled «…, inicio»). */
  alt?: string;
}

/**
 * Q'Barbaridad's horizontal logo: the Q with the awning and basket, beside the script wordmark.
 * The owner's vector (Dec 2026), served as hashed SVG files rather than inlined, so its 17 kB of
 * paths stay out of the JS bundle and are cached once.
 */
export function Logo({ tone = 'default', className, alt = 'Q’Barbaridad' }: LogoProps) {
  const image = (src: string, extra?: string, lazy?: boolean) => (
    <img
      src={src}
      width={1428}
      height={404}
      alt={alt}
      decoding="async"
      // The theme's other logo stays hidden, and a lazy image that is hidden is never fetched.
      loading={lazy ? 'lazy' : undefined}
      className={cn('w-auto', extra, className)}
    />
  );
  if (tone === 'inverse') return image(horizontalInverse, 'block');
  return (
    <>
      {image(horizontal, 'block dark:hidden')}
      {image(horizontalInverse, 'hidden dark:block', true)}
    </>
  );
}
