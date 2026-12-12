import type { LucideIcon } from 'lucide-react';
import { cn } from '@qb/ui/components';

export interface IconDiscProps {
  Icon: LucideIcon;
  /** `md` (64 px) heads an empty state; `sm` (48 px) one inside a panel. */
  size?: 'md' | 'sm';
  className?: string;
}

/** An icon on a mint disc: what an empty state shows in place of a picture. Decorative. */
export function IconDisc({ Icon, size = 'md', className }: IconDiscProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mx-auto grid place-items-center rounded-full bg-well text-accent-text',
        size === 'md' ? 'size-16' : 'size-12',
        className,
      )}
    >
      <Icon className={size === 'md' ? 'size-8' : 'size-6'} strokeWidth={1.75} />
    </span>
  );
}
