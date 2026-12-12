import { Badge, ThemeToggle } from '@qb/ui/components';
import { ROLE_LABEL, SignOutButton, useMe } from '../../features/auth';
import { SyncNowButton, SyncStatus } from '../../features/sync';
import { ScreenBar } from '../../components/ScreenBar';
import { Panel } from '../../components/Panel';
import { SAVED_HERE } from '../../lib/copy';

/** «Más»: the account, syncing and the theme; later the settings and statistics. */
export function MoreScreen() {
  const me = useMe();
  return (
    <>
      <ScreenBar title="Más" description="Tu cuenta, la sincronización y la apariencia." />
      {/* One column of panels: side by side they left ragged holes. */}
      <div className="grid max-w-2xl gap-4 md:gap-6">
        {me && (
          <Panel title="Cuenta" aside={<Badge tone="accent">{ROLE_LABEL[me.role]}</Badge>}>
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
            {`Todo lo que registras ${SAVED_HERE.charAt(0).toLowerCase()}${SAVED_HERE.slice(1)}`}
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
