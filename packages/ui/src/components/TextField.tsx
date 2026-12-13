import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  /**
   * The unit inside the field, at its end («CUP», «%», «lb»): the label stays one word and the
   * field can be as narrow as its value. Read with the label.
   */
  suffix?: string;
}

/**
 * A labelled text input with an optional hint and an error, both tied to it for screen readers.
 * Pass `id` to reach the input (to focus it); the label follows it.
 */
export function TextField({ label, hint, error, suffix, className, ...input }: TextFieldProps) {
  // A caller's id (to focus the field) names it; otherwise one is made.
  const own = useId();
  const id = input.id ?? own;
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={className}>
      <label htmlFor={id} className="font-semibold text-ink-strong">
        {label}
        {suffix && <span className="sr-only"> ({suffix})</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-small text-ink-muted">
          {hint}
        </p>
      )}
      <div className="relative mt-1.5">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={described || undefined}
          className={cn(
            'h-field w-full rounded-control border bg-surface px-4 text-body text-ink-strong focus:border-accent',
            suffix && 'pr-14 tabular-nums',
            error ? 'border-danger' : 'border-line-control',
          )}
          {...input}
        />
        {suffix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-small font-semibold text-ink-muted"
          >
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-small font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
