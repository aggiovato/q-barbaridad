import { cn } from '../lib/cn';

export interface WaveEdgeProps {
  /** The side the colour comes from: the wave runs along the opposite edge of the strip. */
  from: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

/**
 * A slow wavy edge in `chrome`, shared by both apps (the ERP's sign-in and «Inicio», the store's
 * footer): three layers of a wave drift along the edge at their own speeds, so the contour keeps
 * changing. Decorative and CSS only (`.wave-edge` in base.css); still under reduced motion.
 * Place it against the coloured block's edge, outside it (a band's bottom: `from="top"` at
 * `top-full`); set `--wave-color` for another colour.
 */
export function WaveEdge({ from, className }: WaveEdgeProps) {
  return (
    <span aria-hidden="true" data-from={from} className={cn('wave-edge', className)}>
      <span />
      <span />
      <span />
    </span>
  );
}
