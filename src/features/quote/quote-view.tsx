'use client';

import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, buttonVariants } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/form-field';
import { Heading, Text } from '@/components/ui/layout';
import { lineKey, MAX_QUANTITY } from '@/domain/quote';
import { Link } from '@/i18n/navigation';
import { useQuoteStore } from './quote-store';

/**
 * Minimal quote list and demo request (T3.6). The full review page and form — options per
 * line, agency details, BVP/NASPO, confirmation summary — arrive in F6.
 */
export function QuoteView() {
  const t = useTranslations('Quote');
  const items = useQuoteStore((s) => s.items);
  const setQuantity = useQuoteStore((s) => s.setQuantity);
  const remove = useQuoteStore((s) => s.remove);
  const [sent, setSent] = useState(false);

  if (items.length === 0 && !sent) {
    return (
      <div className="space-y-6">
        <Text tone="muted">{t('empty')}</Text>
        <Link href="/" className={buttonVariants({ variant: 'secondary' })}>
          {t('browse')}
        </Link>
      </div>
    );
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Demo only: nothing leaves the browser (CLAUDE.md content rules).
    setSent(true);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <ul className="divide-ink-700 divide-y" aria-label={t('title')}>
        {items.map((item) => {
          const key = lineKey(item);
          return (
            <li key={key} className="flex items-center justify-between gap-4 py-4">
              <span className="display text-2xl">{item.name}</span>
              <span className="flex items-center gap-3">
                <label className="sr-only" htmlFor={`qty-${key}`}>
                  {`${t('quantity')} — ${item.name}`}
                </label>
                <Input
                  id={`qty-${key}`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_QUANTITY}
                  value={item.quantity}
                  onChange={(e) => setQuantity(key, Number(e.target.value))}
                  className="w-24"
                />
                <button
                  type="button"
                  onClick={() => remove(key)}
                  className="hover:bg-ink-50/10 grid size-11 place-items-center rounded-full"
                  aria-label={t('remove', { name: item.name })}
                >
                  <Trash2 aria-hidden="true" className="size-5" />
                </button>
              </span>
            </li>
          );
        })}
      </ul>

      {sent ? (
        <div role="status" className="border-ink-700 rounded-card space-y-3 border p-6">
          <Heading level={2} size="md">
            {t('done')}
          </Heading>
          <Text tone="muted">{t('doneBody')}</Text>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5" aria-labelledby="quote-form-title">
          <Heading level={2} size="md" id="quote-form-title">
            {t('demoTitle')}
          </Heading>
          <p className="text-ink-300 text-sm">{t('demoNotice')}</p>
          <FormField label={t('name')} required>
            {({ id }) => <Input id={id} name="name" autoComplete="name" required />}
          </FormField>
          <FormField label={t('agency')} required>
            {({ id }) => <Input id={id} name="agency" autoComplete="organization" required />}
          </FormField>
          <FormField label={t('email')} required>
            {({ id }) => <Input id={id} name="email" type="email" autoComplete="email" required />}
          </FormField>
          <Button type="submit" size="lg">
            {t('submit')}
          </Button>
        </form>
      )}
    </div>
  );
}
