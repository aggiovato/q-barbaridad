import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { EmptyState } from '@qb/ui/components';
import { PageHeader } from '../../components/PageHeader';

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
      <PageHeader title={title}>{lead}</PageHeader>
      <EmptyState
        level="h2"
        title="En preparación"
        art={
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-well">
            <Icon aria-hidden="true" className="size-9 text-accent-text" strokeWidth={1.75} />
          </span>
        }
      >
        {children}
      </EmptyState>
    </>
  );
}
