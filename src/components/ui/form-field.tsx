import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Labelled input with hint and inline error (benchmark: visible labels, errors next to the field).
 * The error is announced through aria-describedby and aria-invalid.
 */
export function FormField({
  label,
  hint,
  error,
  required,
  className,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Receives the ids to wire into the control. */
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {required ? (
          <span className="text-accent-text" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint ? (
        <p id={hintId} className="text-ink-300 text-sm">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-accent-text text-sm font-medium" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Text input styled for dark surfaces. */
export function Input({ className, ...props }: ComponentPropsWithoutRef<'input'>) {
  return (
    <input
      className={cn(
        'border-ink-600 bg-ink-950 text-ink-50 placeholder:text-ink-500 min-h-11 rounded-lg border px-3 py-2 text-base',
        'aria-invalid:border-accent-text focus-visible:border-ink-50',
        className,
      )}
      {...props}
    />
  );
}
