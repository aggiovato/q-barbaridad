import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { Button, plural } from '@qb/ui/components';
import { signOut } from '../actions/sign-out';

/**
 * Signs out, which empties the device. With changes still unsent it refuses and says why: they
 * would be lost, so they go first.
 */
export function SignOutButton() {
  const [blocked, setBlocked] = useState<number>();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    setBusy(true);
    const result = await signOut();
    setBusy(false);
    setBlocked(result.ok ? undefined : result.pending);
  };

  return (
    <div className="grid gap-3">
      <Button
        variant="outline"
        onClick={() => void onClick()}
        disabled={busy}
        className="justify-self-start"
      >
        <LogOut aria-hidden="true" className="size-4" />
        Cerrar sesión
      </Button>
      {blocked !== undefined && (
        <p
          role="alert"
          className="rounded-control bg-warning-soft px-3 py-2 text-small text-warning"
        >
          Hay {plural(blocked, 'cambio', 'cambios')} sin enviar. Sincroniza con conexión antes de
          cerrar sesión: al cerrarla se borran los datos de este dispositivo.
        </p>
      )}
    </div>
  );
}
