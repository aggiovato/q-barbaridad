import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '@qb/ui/components';
import { Callout } from '../../components/Callout';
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
    <Callout
      tone="info"
      role="status"
      className="mb-4"
      action={
        <Button onClick={() => void updateServiceWorker(true)} disabled={pending > 0}>
          Actualizar
        </Button>
      }
    >
      Hay una versión nueva.{' '}
      {pending > 0 && (
        <span className="font-normal">Se podrá actualizar cuando se envíen tus cambios.</span>
      )}
    </Callout>
  );
}
