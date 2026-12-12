import { useEffect, useRef, useState } from 'react';
import { Undo2, X } from 'lucide-react';
import { cn } from '@qb/ui/components';
import { dismissNotice, undoNotice, useModalOpen, useNotice } from '../lib/notice';

/** How long a notice stays when nothing holds it (ms). */
const DURATION = 6000;

/** A quiet control on the toast's inverted fill. */
const ACTION =
  'inline-flex h-control items-center rounded-control hover:bg-[color-mix(in_oklab,var(--color-surface)_14%,transparent)]';

export interface NoticeProps {
  /**
   * `page`: the shell's, above the tab bar and any bottom bar (`--bottom-bar`); it steps aside
   * while a modal is open. `dialog`: the open modal's own, at the top, above the sheet.
   */
  placement?: 'page' | 'dialog';
}

/**
 * The app's notices, as the store's basket toast: «Venta vaciada · Deshacer», «Producto guardado»,
 * «Pausaste X · Deshacer», or a warning. The shell mounts one, and an open dialog its own (a
 * modal's top layer would bury the page's). The live region is always mounted, so screen
 * readers announce each one. It closes after a while, but never while the
 * pointer or the keyboard is on it (WCAG 2.2.1); if its time ran out meanwhile it closes when
 * they leave. Inverted ink, so it stands out in both themes.
 */
export function Notice({ placement = 'page' }: NoticeProps) {
  const current = useNotice();
  const modalOpen = useModalOpen();
  // While a modal is open the page's notice stays quiet: the dialog's shows it.
  const notice = placement === 'page' && modalOpen ? undefined : current;
  const held = useRef(false);
  const [expired, setExpired] = useState<number>();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => {
      if (held.current) setExpired(notice.id);
      else dismissNotice();
    }, DURATION);
    return () => clearTimeout(timer);
  }, [notice]);

  const release = () => {
    held.current = false;
    if (notice && expired === notice.id) dismissNotice();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4',
        placement === 'page'
          ? 'bottom-[calc(var(--above-tab-bar)+var(--bottom-bar)+0.75rem)] lg:bottom-[calc(var(--bottom-bar)+1.5rem)]'
          : 'top-[calc(env(safe-area-inset-top)+0.75rem)]',
      )}
    >
      {notice && (
        <div
          key={notice.id}
          onPointerEnter={() => (held.current = true)}
          onPointerLeave={release}
          onFocus={() => (held.current = true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) release();
          }}
          className="animate-rise pointer-events-auto flex max-w-md items-center gap-2 rounded-card bg-ink-strong py-1.5 pr-1.5 pl-4 text-surface shadow-pop"
        >
          <p className="text-small font-semibold">{notice.message}</p>
          {notice.undo && (
            <button
              type="button"
              onClick={() => void undoNotice()}
              className={cn(ACTION, 'gap-1.5 px-3 font-bold')}
            >
              <Undo2 className="size-4" aria-hidden="true" />
              Deshacer
            </button>
          )}
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="Cerrar aviso"
            className={cn(ACTION, 'w-control justify-center')}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
