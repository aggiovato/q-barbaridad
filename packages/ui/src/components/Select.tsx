import { Check, ChevronDown } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react';
import { cn } from '../lib/cn';

/**
 * A branded single select: the WAI-ARIA «select-only combobox» (a button that opens a listbox,
 * focus stays on the button, `aria-activedescendant` marks the active option).
 *
 * - Before hydration, and on touch screens, it renders the native `<select>`: forms work without
 *   JavaScript and phones keep their OS picker.
 * - The value is posted through a hidden input named `name`, so GET forms keep their URL contract.
 * - Keyboard: ↓/↑/Enter/Space/Alt+↓ open; in the list ↑/↓ move, Home/End jump, PageUp/PageDown
 *   move 10, typing jumps to a match, Enter/Space/Alt+↑ pick, Tab picks and moves on, Esc closes.
 *
 * `variant="field"` is a bordered 44 px control (`"form"`, 48 px, in a row of text fields); `variant="bare"` sits inside another frame
 * (the search bar), which draws the divider.
 */
export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

export interface SelectProps<T extends string = string> {
  name: string;
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** The control's id, to focus it (an error): the label follows it. */
  id?: string;
  /** What to fix, under the control and tied to it; the edge turns red. */
  error?: string;
  /** Hide the label visually (it still names the control). */
  hideLabel?: boolean;
  /** Muted prefix shown before the value inside the trigger, e.g. «En:». */
  prefix?: string;
  /**
   * `field` is a control (44 px), beside chips and buttons; `form` sits in a row of text fields
   * and takes their height (48 px); `bare` fills the cell it is given.
   */
  variant?: 'field' | 'form' | 'bare';
  className?: string;
}

const subscribeNoop = () => () => {};

/** True once the component runs in the browser after hydration. */
function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

const COARSE = '(pointer: coarse)';

function subscribeCoarse(listener: () => void) {
  const query = matchMedia(COARSE);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

/** Touch-first devices keep the native picker. */
function useCoarsePointer() {
  return useSyncExternalStore(
    subscribeCoarse,
    () => matchMedia(COARSE).matches,
    () => false,
  );
}

export function Select<T extends string = string>({
  name,
  label,
  options,
  value,
  onChange,
  hideLabel = false,
  prefix,
  variant = 'field',
  className,
  id: givenId,
  error,
}: SelectProps<T>) {
  const ownId = useId();
  const id = givenId ?? ownId;
  const errorId = `${id}-error`;
  const invalid = error ? { 'aria-invalid': true, 'aria-describedby': errorId } : {};
  const edge = error ? 'border-danger' : 'border-line-control';
  const errorText = error && (
    <p id={errorId} className="mt-1 text-small font-semibold text-danger">
      {error}
    </p>
  );
  const hydrated = useHydrated();
  const coarse = useCoarsePointer();
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [active, setActive] = useState(selectedIndex);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const selected = options[selectedIndex];

  // Close on a pointer press outside the control.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  // Keep the active option in view while moving through a long list.
  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const labelClass = hideLabel ? 'sr-only' : 'mb-1.5 block font-semibold text-ink-strong';

  if (!hydrated || coarse) {
    return (
      // Relative: the visually hidden label is positioned against the select, so a select in a
      // scrolling row never widens the page.
      <div className={cn('relative', className)}>
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        {/* The frame carries the border, the prefix and the focus ring, as the custom trigger does. */}
        <div
          className={cn(
            'relative flex items-center bg-surface',
            variant !== 'bare'
              ? cn(
                  variant === 'form' ? 'h-field' : 'h-control',
                  'rounded-control border has-[select:focus-visible]:focus-ring',
                  edge,
                )
              : 'h-full min-h-control',
          )}
        >
          {prefix && (
            <span aria-hidden="true" className="shrink-0 pl-3 text-ink-muted">
              {prefix}
            </span>
          )}
          <select
            id={id}
            name={name}
            value={value}
            // The options are the only values the native select can hold.
            onChange={(event) => onChange(event.target.value as T)}
            {...invalid}
            className={cn(
              'h-full w-full min-w-0 appearance-none bg-transparent pr-9 font-semibold text-ink-strong',
              prefix ? 'pl-1.5' : 'pl-3',
              variant !== 'bare' && 'focus-visible:shadow-none focus-visible:outline-none',
            )}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
        </div>
        {errorText}
      </div>
    );
  }

  const openAt = (index: number) => {
    setActive(index);
    setOpen(true);
  };
  const pick = (index: number) => {
    const option = options[index];
    setOpen(false);
    if (option && option.value !== value) onChange(option.value);
  };
  const typeAhead = (key: string) => {
    const now = Date.now();
    typed.current.text = now - typed.current.at > 500 ? key : typed.current.text + key;
    typed.current.at = now;
    const needle = typed.current.text.toLocaleLowerCase('es');
    const start = open ? active : selectedIndex;
    const ordered = [...options.slice(start + 1), ...options.slice(0, start + 1)];
    const match = ordered.find((option) => option.label.toLocaleLowerCase('es').startsWith(needle));
    if (!match) return;
    const index = options.indexOf(match);
    if (open) setActive(index);
    else onChange(match.value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        openAt(selectedIndex);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        openAt(event.key === 'Home' ? 0 : last);
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        typeAhead(event.key);
      }
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (event.altKey) pick(active);
        else setActive(Math.min(last, active + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (event.altKey) pick(active);
        else setActive(Math.max(0, active - 1));
        break;
      case 'Home':
        event.preventDefault();
        setActive(0);
        break;
      case 'End':
        event.preventDefault();
        setActive(last);
        break;
      case 'PageDown':
        event.preventDefault();
        setActive(Math.min(last, active + 10));
        break;
      case 'PageUp':
        event.preventDefault();
        setActive(Math.max(0, active - 10));
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        pick(active);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        pick(active);
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) typeAhead(event.key);
    }
  };

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-opt-${index}`;

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <span id={`${id}-label`} className={labelClass}>
        {label}
      </span>
      <input type="hidden" name={name} value={value} />
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? optionId(active) : undefined}
        {...invalid}
        onClick={() => (open ? setOpen(false) : openAt(selectedIndex))}
        onKeyDown={onKeyDown}
        className={cn(
          'flex w-full items-center gap-2 bg-surface pr-3 pl-3 text-left font-semibold text-ink-strong transition-colors',
          variant !== 'bare'
            ? cn(
                variant === 'form' ? 'h-field' : 'h-control',
                'rounded-control border hover:border-accent',
                edge,
              )
            : 'h-full min-h-control hover:bg-canvas focus-visible:outline-offset-[-4px] focus-visible:shadow-none',
          open && variant !== 'bare' && 'border-accent',
        )}
      >
        {prefix && <span className="font-normal text-ink-muted">{prefix}</span>}
        <span id={`${id}-value`} className="min-w-0 flex-1 truncate">
          {selected?.label}
        </span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-ink-muted transition-transform duration-150',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        tabIndex={-1}
        aria-labelledby={`${id}-label`}
        hidden={!open}
        className="animate-pop absolute top-full left-0 z-40 mt-1.5 max-h-80 min-w-full overflow-y-auto rounded-card border border-line bg-surface p-1.5 shadow-pop"
      >
        {options.map((option, index) => {
          const isSelected = index === selectedIndex;
          return (
            <li
              key={option.value}
              id={optionId(index)}
              data-index={index}
              role="option"
              aria-selected={isSelected}
              onPointerMove={() => setActive(index)}
              onClick={() => pick(index)}
              className={cn(
                'flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[0.5rem] px-3 whitespace-nowrap',
                index === active ? 'bg-accent-soft' : '',
                isSelected ? 'font-semibold text-accent-text' : 'text-ink',
              )}
            >
              <Check
                className={cn('size-4 shrink-0', isSelected ? 'text-accent-text' : 'invisible')}
                strokeWidth={3}
                aria-hidden="true"
              />
              {option.label}
            </li>
          );
        })}
      </ul>
      {errorText}
    </div>
  );
}
