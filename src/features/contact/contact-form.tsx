'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/form-field';

const TOPICS = ['quote', 'fit', 'warranty', 'other'] as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldClass =
  'border-ink-600 bg-ink-950 text-ink-50 min-h-11 w-full rounded-lg border px-3 py-2 text-base focus-visible:border-ink-50 aria-invalid:border-accent-text';

/** Contact form (T6.5). Demo only: validated in the browser, never sent. */
export function ContactForm() {
  const t = useTranslations('Contact');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Record<string, string> = {};
    for (const field of ['name', 'message'] as const) {
      if (String(data.get(field) ?? '').trim().length < 2) next[field] = t('required');
    }
    if (!EMAIL.test(String(data.get('email') ?? ''))) next.email = t('emailError');
    setErrors(next);
    if (Object.keys(next).length === 0) setDone(true);
  };

  if (done) {
    return (
      <p role="status" className="display text-3xl">
        {t('done')}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby="contact-form-title" className="space-y-5">
      <h2 id="contact-form-title" className="display text-4xl">
        {t('formTitle')}
      </h2>
      <FormField label={t('topic')}>
        {({ id }) => (
          <select id={id} name="topic" className={fieldClass} defaultValue="quote">
            {TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {t(`topics.${topic}`)}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label={t('name')} error={errors.name} required>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              name="name"
              autoComplete="name"
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
            />
          )}
        </FormField>
        <FormField label={t('email')} error={errors.email} required>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              name="email"
              type="email"
              autoComplete="email"
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
            />
          )}
        </FormField>
      </div>
      <FormField label={t('message')} error={errors.message} required>
        {({ id, describedBy, invalid }) => (
          <textarea
            id={id}
            name="message"
            rows={5}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            className={`${fieldClass} resize-y`}
          />
        )}
      </FormField>
      <Button type="submit" size="lg">
        {t('submit')}
      </Button>
    </form>
  );
}
