import { Download, Share } from 'lucide-react';
import { buttonClass, cn } from '@qb/ui/components';
import { useInstall } from '../use-install';

/**
 * The store as an app on the phone, offered quietly in the footer: «Instalar la app» where the
 * browser can do it, how to on an iPhone, nothing once installed. Never a banner or a pop-up.
 */
export function InstallApp({ className }: { className?: string }) {
  const { way, install } = useInstall();
  if (way === 'none') return null;
  if (way === 'ios') {
    return (
      <p className={cn('flex items-start gap-2 text-small', className)}>
        <Share aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>Tenla como app: pulsa «Compartir» y luego «Añadir a pantalla de inicio».</span>
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={() => void install()}
      className={cn(
        buttonClass('outline'),
        'border-on-chrome text-on-chrome hover:bg-[color-mix(in_oklab,var(--color-on-chrome)_10%,transparent)]',
        className,
      )}
    >
      <Download aria-hidden="true" className="size-4" />
      Instalar la app
    </button>
  );
}
