'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, LoaderCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import {
  validateContactMessage,
  type ContactErrors,
  type ContactMessage,
} from '@/domain/contact-message';
import { cn } from '@/lib/cn';

/** How long the demo "sending" state lasts, so the state change is visible. Nothing is sent. */
export const DEMO_SEND_MS = 900;

const FIELDS = ['name', 'email', 'phone', 'message'] as const;

const fieldClass =
  'border-ink-600 text-ink-50 placeholder:text-ink-500 focus-visible:border-ink-50 aria-invalid:border-accent-text min-h-12 w-full border-0 border-b bg-transparent px-0 py-2 text-lg outline-none transition-colors focus-visible:outline-none';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done'; email: string };

/**
 * Contact form (F15). Demo only: validated in the browser, a short "sending" state, then a
 * confirmation that says nothing was sent. Errors sit next to each field and focus moves to the
 * first one.
 */
export function ContactForm({ idPrefix = 'contact' }: { idPrefix?: string }) {
  const t = useTranslations('Contact');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (status.kind === 'done') doneRef.current?.focus();
  }, [status.kind]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === 'sending') return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = validateContactMessage(data);
    if (!result.ok) {
      setErrors(result.errors);
      const first = FIELDS.find((f) => result.errors[f]);
      // After React renders the errors (a timeout also runs in background tabs).
      setTimeout(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
      return;
    }
    setErrors({});
    setStatus({ kind: 'sending' });
    const sent: ContactMessage = result.message;
    timer.current = setTimeout(() => setStatus({ kind: 'done', email: sent.email }), DEMO_SEND_MS);
  };

  if (status.kind === 'done') {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-5 outline-none"
      >
        <span className="bg-accent grid size-16 place-items-center rounded-full motion-safe:animate-[pop-in_420ms_var(--ease-out-quart)_both]">
          <Check aria-hidden="true" className="size-8" strokeWidth={2.5} />
        </span>
        <p className="display text-5xl">{t('doneTitle')}</p>
        <p className="text-ink-200 max-w-md text-lg">{t('doneBody', { email: status.email })}</p>
        <Button variant="secondary" onClick={() => setStatus({ kind: 'idle' })}>
          {t('again')}
        </Button>
      </div>
    );
  }

  const sending = status.kind === 'sending';
  const error = (field: keyof ContactErrors) =>
    errors[field] ? t(`errors.${errors[field]}` as 'errors.required') : undefined;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={`${idPrefix}-form-title`}
      aria-busy={sending}
      className="space-y-7"
    >
      <div className="space-y-2">
        <h3 id={`${idPrefix}-form-title`} className="display text-4xl sm:text-5xl">
          {t('formTitle')}
        </h3>
        <p className="text-ink-300 text-sm">{t('formNote')}</p>
      </div>
      <div className="grid gap-7 sm:grid-cols-2">
        <FormField label={t('name')} error={error('name')} required>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="name"
              autoComplete="name"
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={fieldClass}
            />
          )}
        </FormField>
        <FormField label={t('email')} error={error('email')} required>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="email"
              type="email"
              autoComplete="email"
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={fieldClass}
            />
          )}
        </FormField>
      </div>
      <FormField label={t('phone')} error={error('phone')} required>
        {({ id, describedBy, invalid }) => (
          <input
            id={id}
            name="phone"
            type="tel"
            autoComplete="tel"
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            className={fieldClass}
          />
        )}
      </FormField>
      <FormField label={t('message')} error={error('message')} required>
        {({ id, describedBy, invalid }) => (
          <textarea
            id={id}
            name="message"
            rows={4}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            className={cn(fieldClass, 'resize-y')}
          />
        )}
      </FormField>
      <Button
        type="submit"
        size="lg"
        disabled={sending}
        icon={
          sending ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : undefined
        }
      >
        {sending ? t('sending') : t('submit')}
      </Button>
    </form>
  );
}
