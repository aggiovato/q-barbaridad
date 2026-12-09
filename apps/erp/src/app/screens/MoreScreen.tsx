import { Badge, ThemeToggle } from '@qb/ui/components';
import { SignOutButton, useSession } from '../../features/auth';
import { SyncNowButton, SyncStatus } from '../../features/sync';
import { PageHeader } from '../../components/PageHeader';
import { Panel } from '../../components/Panel';

const ROLE = { owner: 'Dueño', staff: 'Dependiente' } as const;

/** «Más»: the account, syncing and the theme; later the settings and statistics. */
export function MoreScreen() {
  const session = useSession();
  const me = session.status === 'signed_in' ? session.me : undefined;
  return (
    <>
      <PageHeader title="Más">Tu cuenta, la sincronización y la apariencia.</PageHeader>
      <div className="grid items-start gap-4 md:grid-cols-2 md:gap-6">
        {me && (
          <Panel title="Cuenta" aside={<Badge tone="accent">{ROLE[me.role]}</Badge>}>
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-full bg-well text-title font-bold text-accent-text"
              >
                {me.displayName.trim().charAt(0).toUpperCase()}
              </span>
              <p className="min-w-0">
                <span className="block truncate font-semibold text-ink-strong">
                  {me.displayName}
                </span>
                <span className="block truncate text-small text-ink-muted">
                  Usuario: {me.username}
                </span>
              </p>
            </div>
            <SignOutButton />
          </Panel>
        )}
        <Panel title="Sincronización">
          <SyncStatus variant="full" />
          <p className="text-small text-ink-muted">
            Lo que registras se guarda en este dispositivo y se envía solo cuando hay conexión.
          </p>
          <div>
            <SyncNowButton />
          </div>
        </Panel>
        <Panel title="Apariencia">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="min-w-0">
              <span className="block font-semibold text-ink-strong">Tema</span>
              <span className="block text-small text-ink-muted">
                Del sistema, claro u oscuro, en este dispositivo.
              </span>
            </p>
            <ThemeToggle />
          </div>
        </Panel>
      </div>
    </>
  );
}
