'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import {
  REGISTRATION_DAYS,
  REGISTRATION_FIELDS,
  validateRegistration,
  type RegistrationErrors,
  type WarrantyRegistration,
} from '@/domain/warranty-registration';

const fieldClass =
  'border-ink-600 text-ink-50 focus-visible:border-ink-50 aria-invalid:border-accent-text min-h-12 w-full border-0 border-b bg-transparent px-0 py-2 text-base outline-none focus-visible:outline-none';

const TYPES: Partial<Record<keyof WarrantyRegistration, { type: string; autoComplete?: string }>> =
  {
    officer: { type: 'text', autoComplete: 'name' },
    agency: { type: 'text', autoComplete: 'organization' },
    email: { type: 'email', autoComplete: 'email' },
    address: { type: 'text', autoComplete: 'street-address' },
    city: { type: 'text', autoComplete: 'address-level2' },
    state: { type: 'text', autoComplete: 'address-level1' },
    zip: { type: 'text', autoComplete: 'postal-code' },
    phone: { type: 'tel', autoComplete: 'tel' },
    purchased: { type: 'date' },
  };

/**
 * Register your vest (F15) with the fields of Onyx's official form. Demo: checked in the browser
 * (including the 30-day window), never sent.
 */
export function RegistrationForm() {
  const t = useTranslations('Warranty');
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateRegistration(
      Object.fromEntries(new FormData(event.currentTarget)),
      new Date(),
    );
    if (!result.ok) {
      setErrors(result.errors);
      const first = REGISTRATION_FIELDS.find((f) => result.errors[f]);
      setTimeout(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
      return;
    }
    setErrors({});
    setDone(true);
  };

  if (done) {
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <span className="bg-accent grid size-14 place-items-center rounded-full motion-safe:animate-[pop-in_420ms_var(--ease-out-quart)_both]">
          <Check aria-hidden="true" className="size-7" strokeWidth={2.5} />
        </span>
        <p className="display text-4xl">{t('registerDone')}</p>
        <Button variant="secondary" onClick={() => setDone(false)}>
          {t('registerAgain')}
        </Button>
      </div>
    );
  }

  const error = (f: keyof WarrantyRegistration) =>
    errors[f]
      ? t(`errors.${errors[f]}` as 'errors.required', { days: REGISTRATION_DAYS })
      : undefined;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {REGISTRATION_FIELDS.map((field) => (
          <FormField key={field} label={t(`fields.${field}`)} error={error(field)} required>
            {({ id, describedBy, invalid }) => (
              <input
                id={id}
                name={field}
                type={TYPES[field]?.type ?? 'text'}
                autoComplete={TYPES[field]?.autoComplete}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                className={fieldClass}
              />
            )}
          </FormField>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <Button type="submit" size="lg">
          {t('registerSubmit')}
        </Button>
        <p className="text-ink-300 text-sm">{t('registerNote')}</p>
      </div>
    </form>
  );
}
