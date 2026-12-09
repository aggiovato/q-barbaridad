import { RefreshCw } from 'lucide-react';
import { Button } from '@qb/ui/components';
import { useSyncStatus } from '../hooks/use-sync-status';
import { syncNow } from '../sync-engine';
import { SyncPhase } from '../sync.types';

/** Syncs on demand, for when the owner wants the store's orders now rather than in a minute. */
export function SyncNowButton() {
  const { phase } = useSyncStatus();
  const syncing = phase === SyncPhase.Syncing;
  return (
    <Button variant="outline" onClick={() => void syncNow()} disabled={syncing}>
      <RefreshCw aria-hidden="true" className="size-4" />
      {syncing ? 'Sincronizando…' : 'Sincronizar ahora'}
    </Button>
  );
}
