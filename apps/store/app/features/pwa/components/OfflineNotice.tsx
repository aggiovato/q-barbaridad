import { WifiOff } from 'lucide-react';
import { cn } from '@qb/ui/components';
import { useOnline } from '../use-online';

const TIME = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Says so when there is no connection: what is on screen is the last copy kept on this phone,
 * and its prices are from when it was loaded. Nothing while online.
 */
export function OfflineNotice({
  savedAt,
  className,
}: {
  savedAt: number | undefined;
  className?: string;
}) {
  const online = useOnline();
  if (online) return null;
  return (
    <p
      role="status"
      className={cn(
        'mx-auto flex max-w-3xl items-start gap-2 rounded-card bg-warning-soft px-4 py-3 text-small text-ink',
        className,
      )}
    >
      <WifiOff aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <strong className="font-semibold">Sin conexión.</strong> Ves lo último que se cargó
        {savedAt === undefined ? '' : `, con precios del ${TIME.format(savedAt)}`}; pueden haber
        cambiado.
      </span>
    </p>
  );
}
