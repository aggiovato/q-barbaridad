import { useRef, useState, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  /** The field's name for screen readers; the placeholder is not a label. */
  label: string;
  /** Inside the frame, before the field: a scope select, or the search icon. */
  before?: ReactNode;
  /** Inside the frame, after the field: a submit button. */
  after?: ReactNode;
  /** For a controlled field: empties its value. Uncontrolled fields are emptied here. */
  onClear?: () => void;
  ref?: Ref<HTMLInputElement>;
  className?: string;
}

/**
 * The shops' search field: a 2 px teal frame that carries the one focus ring for the field (the
 * input draws none of its own, so the ring never doubles inside the frame), optional parts before
 * and after, and a button that empties the field and puts the focus back in it, shown while
 * there is text. The browser's own clear button is hidden, so every browser shows the same one.
 */
export function SearchField({
  id,
  label,
  before,
  after,
  onClear,
  ref,
  className,
  value,
  defaultValue,
  onInput,
  ...input
}: SearchFieldProps) {
  const own = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState(Boolean(defaultValue));
  const filled = value === undefined ? typed : String(value) !== '';

  const setRefs = (node: HTMLInputElement | null) => {
    own.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const clear = () => {
    if (onClear) onClear();
    else if (own.current) own.current.value = '';
    setTyped(false);
    own.current?.focus();
  };

  return (
    <div
      className={cn(
        'flex h-field min-w-0 items-stretch rounded-control border-2 border-accent bg-surface has-[input:focus-visible]:focus-ring',
        className,
      )}
    >
      {before}
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <input
        {...input}
        ref={setRefs}
        id={id}
        type="search"
        value={value}
        defaultValue={defaultValue}
        onInput={(event) => {
          setTyped(event.currentTarget.value !== '');
          onInput?.(event);
        }}
        className="min-w-0 flex-1 bg-transparent px-3 text-body text-ink-strong placeholder:text-ink-faint focus-visible:shadow-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
      />
      {filled && (
        <button
          type="button"
          onClick={clear}
          aria-label="Borrar la búsqueda"
          className="mr-0.5 grid size-11 shrink-0 place-items-center self-center rounded-control text-ink-muted hover:bg-canvas hover:text-ink focus-visible:outline-offset-0"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      )}
      {after}
    </div>
  );
}
