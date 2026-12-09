import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent } from 'react';
import { CheckCircle2, Undo2, X } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@qb/ui/components';
import { countItems } from '../../../lib/plural';
import { dismissNotice, undoRemove, useOrderNotice, useOrderSummary } from '../order-store';

const DURATION = { added: 3500, removed: 6000 } as const;

/** A quiet control on the toast's deep teal. */
const ACTION =
  'inline-flex h-10 items-center rounded-control hover:bg-[color-mix(in_oklab,var(--color-on-chrome)_14%,transparent)]';

/**
 * Feedback for the basket: «Añadido» after a new product, only when neither the «Tu cesta» panel
 * nor the phone's basket bar is on screen (they already show it), and «Quitaste X · Deshacer»
 * after any removal. The live region is always mounted so screen readers announce both.
 *
 * Timing (WCAG 2.2.1): a removal made from the keyboard stays until closed, so «Deshacer» is
 * reachable at any pace; otherwise the toast closes after a while, never under the pointer or
 * keyboard focus, and closes as soon as both leave if its time ran out meanwhile. How the
 * customer acted is read when they act (the last key or pointer press), because by the time the
 * toast shows, the control they used may be gone. If a removal dropped focus, it moves to
 * «Deshacer».
 */
export function OrderToast() {
  const notice = useOrderNotice();
  const { items } = useOrderSummary();
  const [visible, setVisible] = useState(false);
  const undoRef = useRef<HTMLButtonElement>(null);
  const lastInput = useRef<'keyboard' | 'pointer'>('pointer');
  const hovered = useRef(false);
  const focused = useRef(false);
  const expired = useRef(false);

  useEffect(() => {
    const onKey = () => (lastInput.current = 'keyboard');
    const onPointer = () => (lastInput.current = 'pointer');
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);

  // Whether to show depends on the page (is a basket already on screen?), so it is decided after
  // render, before paint; that is the one setState an effect is for.
  useLayoutEffect(() => {
    expired.current = false;
    // oxlint-disable-next-line react/set-state-in-effect
    if (!notice) return setVisible(false);
    // getClientRects is empty for display:none, and unlike offsetParent it works on fixed bars.
    const shown = (selector: string) =>
      [...document.querySelectorAll(selector)].some((el) => el.getClientRects().length > 0);
    if (notice.kind === 'added' && shown('[data-order-panel], [data-order-bar]')) {
      return setVisible(false);
    }
    setVisible(true);
    const frame =
      notice.kind === 'removed'
        ? requestAnimationFrame(() => {
            if (document.activeElement === document.body) undoRef.current?.focus();
          })
        : 0;
    if (notice.kind === 'removed' && lastInput.current === 'keyboard') {
      return () => cancelAnimationFrame(frame);
    }
    const timer = setTimeout(() => {
      if (hovered.current || focused.current) expired.current = true;
      else dismissNotice();
    }, DURATION[notice.kind]);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [notice]);

  const resume = () => {
    if (expired.current && !hovered.current && !focused.current) dismissNotice();
  };

  const message =
    notice?.kind === 'added'
      ? `${notice.name} añadido · ${countItems(items)}`
      : notice?.kind === 'removed'
        ? `Quitaste ${notice.line.name} de la cesta`
        : '';

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4 [body:has([data-order-bar])_&]:bottom-24 xl:[body:has([data-order-bar])_&]:bottom-6"
    >
      {visible && notice && (
        <div
          key={notice.id}
          onPointerEnter={() => (hovered.current = true)}
          onPointerLeave={() => {
            hovered.current = false;
            resume();
          }}
          // Only focus the customer can see holds the toast: focus moved here by script after a
          // click (to «Deshacer») must not keep it open for good.
          onFocus={(event: FocusEvent<HTMLDivElement>) =>
            (focused.current = event.target.matches(':focus-visible'))
          }
          onBlur={(event: FocusEvent<HTMLDivElement>) => {
            if (event.currentTarget.contains(event.relatedTarget)) return;
            focused.current = false;
            resume();
          }}
          className="animate-rise pointer-events-auto flex max-w-md items-center gap-3 rounded-card bg-chrome py-2 pr-2 pl-4 text-on-chrome-strong shadow-pop"
        >
          {notice.kind === 'added' && (
            <CheckCircle2 className="size-5 shrink-0 text-promo-on-chrome" aria-hidden="true" />
          )}
          <p className="text-small font-semibold">{message}</p>
          {notice.kind === 'removed' ? (
            <button
              ref={undoRef}
              type="button"
              onClick={undoRemove}
              className={cn(ACTION, 'gap-1.5 px-3 font-bold text-promo-on-chrome')}
            >
              <Undo2 className="size-4" aria-hidden="true" />
              Deshacer
            </button>
          ) : (
            <Link to="/carrito" className={cn(ACTION, 'px-3 font-bold text-promo-on-chrome')}>
              Ver cesta
            </Link>
          )}
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="Cerrar aviso"
            className={cn(ACTION, 'size-10 justify-center text-on-chrome')}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
