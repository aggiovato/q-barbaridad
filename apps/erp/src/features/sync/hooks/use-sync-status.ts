import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../db/database';
import { useSyncState } from '../sync-store';

/** What the shell shows about syncing: the phase, the last sync, and what waits or was refused. */
export function useSyncStatus() {
  const state = useSyncState();
  const pending = useLiveQuery(() => db.outbox.count(), [], 0);
  const refused = useLiveQuery(() => db.rejected.count(), [], 0);
  return { ...state, pending, refused };
}
