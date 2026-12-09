import { AlertTriangle, CloudCheck, CloudOff, KeyRound, RefreshCw } from 'lucide-react';
import { cn, plural } from '@qb/ui/components';
import { useSyncStatus } from '../hooks/use-sync-status';
import { SyncPhase } from '../sync.types';

const time = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' });
const day = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' });

/** «a las 10:42» today, «el 3 dic.» before. */
function when(at: number, now = Date.now()) {
  const sameDay = new Date(at).toDateString() === new Date(now).toDateString();
  return sameDay ? `a las ${time.format(at)}` : `el ${day.format(at)}`;
}

/** Each phase's icon and the tint of its disc. Text always says the phase: never colour alone. */
const PHASES = {
  [SyncPhase.Idle]: { Icon: CloudCheck, disc: 'bg-success-soft text-success' },
  [SyncPhase.Syncing]: { Icon: RefreshCw, disc: 'bg-accent-soft text-accent-text' },
  [SyncPhase.Offline]: { Icon: CloudOff, disc: 'bg-canvas text-ink-muted' },
  [SyncPhase.SignedOut]: { Icon: KeyRound, disc: 'bg-warning-soft text-warning' },
  [SyncPhase.Failed]: { Icon: AlertTriangle, disc: 'bg-danger-soft text-danger' },
} as const;

const HEADLINES = {
  [SyncPhase.Idle]: 'Al día',
  [SyncPhase.Syncing]: 'Sincronizando…',
  [SyncPhase.Offline]: 'Sin conexión',
  [SyncPhase.SignedOut]: 'Sesión caducada',
  [SyncPhase.Failed]: 'No se pudo sincronizar',
} as const;

export interface SyncStatusProps {
  /** `pill` in the header, short on phones; `full` where there is room to say everything. */
  variant?: 'pill' | 'full';
  className?: string;
}

/**
 * Whether this device is in step with the server, in words: the phase, the last sync and what
 * waits to be sent. A polite live region, so a change is announced without taking focus. The
 * pill drops the time on phones and shortens «cambios por enviar» to «por enviar»; each form is
 * hidden from the other width with `display`, so a screen reader reads only one.
 */
export function SyncStatus({ variant = 'pill', className }: SyncStatusProps) {
  const { phase, lastSyncAt, pending } = useSyncStatus();
  const { Icon, disc } = PHASES[phase];
  const headline =
    phase === SyncPhase.Idle && lastSyncAt === undefined ? 'Sin sincronizar' : HEADLINES[phase];
  const full =
    pending > 0
      ? plural(pending, 'cambio por enviar', 'cambios por enviar')
      : lastSyncAt !== undefined
        ? when(lastSyncAt)
        : undefined;
  const short = pending > 0 ? `${pending} por enviar` : undefined;
  const pill = variant === 'pill';
  return (
    <p
      role="status"
      className={cn(
        'flex min-w-0 items-center gap-2.5 text-small text-ink-muted',
        pill && 'h-11 rounded-full border border-line bg-surface py-1 pr-4 pl-1',
        className,
      )}
    >
      <span className={cn('grid size-8 shrink-0 place-items-center rounded-full', disc)}>
        <Icon
          aria-hidden="true"
          className={cn('size-4', phase === SyncPhase.Syncing && 'motion-safe:animate-spin')}
        />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="font-semibold whitespace-nowrap text-ink-strong">{headline}</span>
        {full && <span className={cn('tabular-nums', pill && 'max-sm:hidden')}> · {full}</span>}
        {pill && short && <span className="tabular-nums sm:hidden"> · {short}</span>}
      </span>
    </p>
  );
}
