import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

/**
 * Buttons share one height (44 px, `h-control`). `primary` is teal (actions, reserving included),
 * `promo` is orange (offers and the way into the basket), `outline` and `ghost` are secondary;
 * `chrome` is the secondary action on the deep teal (`bg-chrome`, `bg-band`: banner, order number) and `inverse` its primary one. Pick a
 * variant rather than overriding one's colours with classes: `cn` does not resolve conflicts.
 * `buttonClass` gives the same look to links (`<Link className={buttonClass(...)}>`).
 */
export type ButtonVariant =
  'primary' | 'promo' | 'outline' | 'ghost' | 'chrome' | 'inverse' | 'danger';
export type ButtonSize = 'md' | 'lg' | 'bar';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  promo: 'bg-promo text-on-promo hover:bg-promo-hover',
  outline:
    'border border-line-control bg-surface text-ink-strong hover:border-accent hover:text-accent-text',
  ghost: 'text-accent-text hover:bg-accent-soft',
  /** What cannot be taken back lightly (retiring, deleting): danger ink, outlined, never filled. */
  danger: 'border border-danger bg-surface text-danger hover:bg-danger-soft',
  /** The primary action on the deep teal: light, with the band's teal as its ink. */
  inverse: 'bg-on-chrome-strong text-chrome hover:bg-on-chrome',
  chrome:
    'border border-[color-mix(in_oklab,var(--color-on-chrome)_40%,transparent)] text-on-chrome-strong hover:border-[color-mix(in_oklab,var(--color-on-chrome)_70%,transparent)] hover:bg-[color-mix(in_oklab,var(--color-on-chrome)_12%,transparent)]',
};

const SIZES: Record<ButtonSize, string> = {
  md: 'h-control px-5 text-body',
  lg: 'h-13 px-7 text-lead',
  /** A control in a screen's top bar, as tall as the search beside it, its icon and short label. */
  bar: 'h-field shrink-0 px-3.5 text-body',
};

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md'): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap',
    'transition-[background-color,border-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.97]',
    'disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100',
    VARIANTS[variant],
    SIZES[size],
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant, size, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={cn(buttonClass(variant, size), className)} {...rest} />;
}
