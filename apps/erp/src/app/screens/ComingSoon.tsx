import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { EmptyState } from '@qb/ui/components';
import { IconDisc } from '../../components/IconDisc';
import { ScreenBar } from '../../components/ScreenBar';

export interface ComingSoonProps {
  title: string;
  /** The section's line under its title. */
  lead: string;
  Icon: LucideIcon;
  /** What this section will do, one or two sentences. */
  children: ReactNode;
}

/** A section whose feature has not landed yet: its heading, and a panel saying what it will hold. */
export function ComingSoon({ title, lead, Icon, children }: ComingSoonProps) {
  return (
    <>
      <ScreenBar title={title} description={lead} />
      <EmptyState level="h2" title="En preparación" art={<IconDisc Icon={Icon} />}>
        {children}
      </EmptyState>
    </>
  );
}
