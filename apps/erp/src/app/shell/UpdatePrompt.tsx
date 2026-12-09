import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '@qb/ui/components';
import { useSyncStatus } from '../../features/sync';

/**
 * Offers a new version of the app; never forces it. While changes wait to be sent it says so and
 * holds the update: reloading mid-send is safe (the outbox is in IndexedDB), but a version that
 * reads the database differently should start from an empty queue.
 */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  const { pending } = useSyncStatus();
  if (!needRefresh) return null;
  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card bg-accent-soft py-3 pr-3 pl-4 text-small"
    >
      <p className="text-ink">
        <span className="font-semibold">Hay una versión nueva.</span>{' '}
        {pending > 0 && 'Se podrá actualizar cuando se envíen tus cambios.'}
      </p>
      <Button onClick={() => void updateServiceWorker(true)} disabled={pending > 0}>
        Actualizar
      </Button>
    </div>
  );
}
