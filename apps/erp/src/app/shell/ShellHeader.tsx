import { Store, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { Awning, Logo } from '@qb/ui/components';
import { useSession } from '../../features/auth';
import { SyncStatus } from '../../features/sync';

const ROLE = { owner: 'Dueño', staff: 'Dependiente' } as const;

/**
 * The store's header, for the back office: the thin teal bar (who is signed in), the white
 * header with the logo and the sync status, and the logo's awning as its edge. The teal bar
 * stays off phones, where height at the counter is worth more.
 */
export function ShellHeader() {
  const session = useSession();
  const me = session.status === 'signed_in' ? session.me : undefined;
  return (
    <header className="relative z-10 bg-surface pt-[env(safe-area-inset-top)]">
      <div className="bg-chrome text-caption text-on-chrome max-sm:hidden">
        <div className="flex h-9 items-center gap-6 px-6 lg:px-8">
          <p className="flex items-center gap-1.5">
            <Store aria-hidden="true" className="size-3.5" />
            Gestión de la tienda
          </p>
          {me && (
            <Link
              to="/mas"
              className="ml-auto flex h-full items-center gap-1.5 px-1 font-semibold hover:underline"
            >
              <UserRound aria-hidden="true" className="size-3.5" />
              {me.displayName}
              <span className="font-normal">· {ROLE[me.role]}</span>
            </Link>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/vender" aria-label="Q’Barbaridad, vender" className="shrink-0">
          <Logo alt="" className="h-9 sm:h-11" />
        </Link>
        <SyncStatus className="ml-auto" />
      </div>
      {/* A shallower awning on phones, as in the store. */}
      <Awning className="absolute top-full sm:hidden" stripe={32} />
      <Awning className="absolute top-full hidden sm:block" stripe={48} />
    </header>
  );
}
