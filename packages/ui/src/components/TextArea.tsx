import { useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
}

/** A labelled multi-line field, drawn and described like `TextField` (its `id` names it too). */
export function TextArea({ label, hint, error, className, ...area }: TextAreaProps) {
  const own = useId();
  const id = area.id ?? own;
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
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={described || undefined}
        className={cn(
          'mt-1.5 block w-full rounded-control border bg-surface px-4 py-3 text-body text-ink-strong focus:border-accent',
          // Without `rows`, room for a few lines; with it, exactly what was asked for.
          area.rows === undefined && 'min-h-28',
          error ? 'border-danger' : 'border-line-control',
        )}
        {...area}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-small font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
