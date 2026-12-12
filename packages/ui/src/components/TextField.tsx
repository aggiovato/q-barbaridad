import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

/**
 * A labelled text input with an optional hint and an error, both tied to it for screen readers.
 * Pass `id` to reach the input (to focus it); the label follows it.
 */
export function TextField({ label, hint, error, className, ...input }: TextFieldProps) {
  // A caller's id (to focus the field) names it; otherwise one is made.
  const own = useId();
  const id = input.id ?? own;
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={className}>
      <label htmlFor={id} className="font-semibold text-ink-strong">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-small text-ink-muted">
          {hint}
        </p>
      )}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={described || undefined}
        className={cn(
          'mt-1.5 h-field w-full rounded-control border bg-surface px-4 text-body text-ink-strong focus:border-accent',
          error ? 'border-danger' : 'border-line-control',
        )}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-small font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
