import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@qb/ui/components';
import { modalClosed, modalOpened } from '../lib/notice';
import { Notice } from './Notice';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /**
   * `sheet` (the default) rises from the bottom on phones, its actions under the thumb; `center`
   * stays in the middle everywhere.
   */
  variant?: 'center' | 'sheet';
  /** Beside the title in the header: a count, or an action on the whole content («Vaciar»). */
  aside?: ReactNode;
  /**
   * Whether a click on the backdrop closes it. Off while closing would lose what was typed;
   * Escape and «Cerrar» still close.
   */
  dismissible?: boolean;
  className?: string;
}

/**
 * A modal on the native `<dialog>`: the browser traps focus, closes on Escape and returns focus
 * to what opened it. On opening, focus goes to the element marked `data-autofocus`, if any. `open` drives it; the effect only mirrors it into the DOM API.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  variant = 'sheet',
  dismissible = true,
  aside,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) {
      dialog.showModal();
      // Content mounted while closed cannot use autoFocus: mark the first focus instead.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }
    modalOpened();
    // Only the count: closing here would fire `close` (and onClose) when a dialog born open is
    // remounted (React's strict mode does), shutting it at once. Unmounting removes it anyway.
    return modalClosed;
  }, [open]);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- a click on the backdrop mirrors Escape, which <dialog> already handles from the keyboard.
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      // A click on the backdrop lands on the dialog itself: close, as Escape does.
      onClick={(event) => dismissible && event.target === event.currentTarget && onClose()}
      className={cn(
        'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-panel bg-surface p-0 text-ink shadow-pop backdrop:bg-[color-mix(in_oklab,var(--color-ink)_45%,transparent)] open:flex open:flex-col',
        variant === 'sheet' &&
          'max-sm:mb-0 max-sm:max-h-[90dvh] max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)]',
        className,
      )}
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-line py-2 pr-2 pl-5">
        <h2 id={id} className="mr-auto text-title font-bold">
          {title}
        </h2>
        {aside}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="grid size-control place-items-center rounded-control text-ink-muted hover:bg-canvas hover:text-ink"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </header>
      {/* A column, so content that scrolls by itself (a sale's lines) can keep its footer pinned. */}
      {/* `overscroll-contain`: reaching the end of a long list never scrolls the page behind. */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        {children}
      </div>
      {/* The page's notice is buried under the top layer: an open modal shows it itself. */}
      {open && <Notice placement="dialog" />}
    </dialog>
  );
}
