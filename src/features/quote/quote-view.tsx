'use client';

import Image from 'next/image';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Download, Minus, Plus, Printer, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, buttonVariants } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/form-field';
import { lineKey, MAX_QUANTITY, totalUnits, type QuoteItem } from '@/domain/quote';
import {
  PURCHASE_ROUTES,
  demoReference,
  quoteSummaryText,
  validateQuoteRequest,
  type FieldErrors,
  type QuoteRequest,
} from '@/domain/quote-request';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { useQuoteStore } from './quote-store';

/** What the list needs to know about each catalog product (resolved on the server). */
export interface QuoteCatalogEntry {
  href: string;
  image?: { src: string; alt: string } | undefined;
  sizes: string[];
  colors: string[];
}

const selectClass =
  'border-ink-600 bg-ink-950 text-ink-50 min-h-11 w-full rounded-lg border px-3 py-2 text-base focus-visible:border-ink-50 aria-invalid:border-accent-text';

interface Sent {
  reference: string;
  request: QuoteRequest;
  items: QuoteItem[];
}

/**
 * Quote list and request (F6). The list keeps product, size, color and quantity (persisted, no
 * personal data); the form is validated in the browser and never sent: the confirmation gives a
 * local reference, a printable summary and a text download (CLAUDE.md: demo only).
 */
export function QuoteView({ catalog }: { catalog: Record<string, QuoteCatalogEntry> }) {
  const t = useTranslations('Quote');
  const items = useQuoteStore((s) => s.items);
  const setQuantity = useQuoteStore((s) => s.setQuantity);
  const updateOptions = useQuoteStore((s) => s.updateOptions);
  const remove = useQuoteStore((s) => s.remove);
  const clear = useQuoteStore((s) => s.clear);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sent, setSent] = useState<Sent | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const error = (field: keyof QuoteRequest) => {
    const key = errors[field];
    return key ? t(`errors.${key}` as 'errors.required') : undefined;
  };

  const summaryLabels = {
    heading: t('summaryHeading'),
    reference: t('reference'),
    notice: t('nothingSent'),
    items: t('summaryItems'),
    needSizing: t('needSizing'),
    fields: {
      name: t('name'),
      title: t('titleField'),
      agency: t('agency'),
      state: t('state'),
      email: t('email'),
      phone: t('phone'),
      officers: t('officers'),
      deadline: t('deadline'),
      route: t('route'),
      message: t('message'),
    },
    routes: {
      naspo: t('routes.naspo'),
      'purchase-order': t('routes.purchase-order'),
      other: t('routes.other'),
    },
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const result = validateQuoteRequest(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = Object.keys(result.errors)[0];
      // After React renders the errors, move focus to the first invalid field.
      setTimeout(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
      return;
    }
    // Demo only: nothing leaves the browser (CLAUDE.md content rules).
    setErrors({});
    setSent({
      reference: demoReference(new Date(), Math.random()),
      request: result.request,
      items: [...items],
    });
    window.scrollTo({ top: 0 });
  };

  if (sent) {
    const text = quoteSummaryText(sent.request, sent.items, sent.reference, summaryLabels);
    const download = () => {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `onyx-quote-${sent.reference}.txt`;
      link.click();
      URL.revokeObjectURL(url);
    };
    return (
      <section role="status" aria-labelledby="sent-title" className="space-y-10">
        <div className="space-y-4">
          <p className="eyebrow text-ink-300 font-mono">{t('doneEyebrow')}</p>
          <h2 id="sent-title" className="display text-5xl sm:text-7xl">
            {t('reference')} {sent.reference}
          </h2>
          <p className="text-ink-200 max-w-xl text-lg">{t('nothingSent')}</p>
        </div>
        <pre className="bg-ink-900 border-ink-700 rounded-card overflow-x-auto border p-6 font-mono text-sm whitespace-pre-wrap">
          {text}
        </pre>
        <div className="flex flex-wrap gap-3 print:hidden">
          <Button
            size="lg"
            onClick={() => window.print()}
            icon={<Printer aria-hidden="true" className="size-4" />}
          >
            {t('print')}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={download}
            icon={<Download aria-hidden="true" className="size-4" />}
          >
            {t('download')}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={() => {
              clear();
              setSent(null);
            }}
          >
            {t('startOver')}
          </Button>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <p className="text-ink-200 max-w-xl text-lg">{t('empty')}</p>
        <Link href="/" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
          {t('browse')}
        </Link>
      </div>
    );
  }

  const errorCount = Object.keys(errors).length;

  return (
    <div className="grid gap-16 lg:grid-cols-[7fr_5fr] lg:gap-12">
      <section aria-labelledby="items-title" className="space-y-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="items-title" className="eyebrow text-ink-300 font-mono">
            {t('itemsTitle')}
          </h2>
          <p className="text-ink-300 font-mono text-sm">
            {t('units', { count: totalUnits(items) })}
          </p>
        </div>
        <ul className="divide-ink-700 border-ink-700 divide-y border-y">
          {items.map((item) => {
            const key = lineKey(item);
            const entry = item.kind === 'product' ? catalog[item.slug] : undefined;
            return (
              <li key={key} className="grid grid-cols-[auto_1fr] gap-4 py-6 sm:gap-6">
                <div className="bg-bone relative size-20 overflow-hidden rounded-lg sm:size-28">
                  {entry?.image ? (
                    <Image
                      src={entry.image.src}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-contain mix-blend-multiply"
                    />
                  ) : null}
                </div>
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    {entry ? (
                      <Link href={entry.href} className="display text-3xl hover:underline">
                        {item.name}
                      </Link>
                    ) : (
                      <p className="display text-3xl">{item.name}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(key)}
                      className="hover:bg-ink-50/10 grid size-11 shrink-0 place-items-center rounded-full"
                      aria-label={t('remove', { name: item.name })}
                    >
                      <Trash2 aria-hidden="true" className="size-5" />
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {item.kind === 'product' && entry ? (
                      <>
                        <Option
                          id={`${slugOf(key)}-size`}
                          label={`${t('size')} — ${item.name}`}
                          visible={t('size')}
                        >
                          {(id) => (
                            <select
                              id={id}
                              className={selectClass}
                              value={item.size ?? ''}
                              onChange={(e) =>
                                updateOptions(key, { size: e.target.value, color: item.color })
                              }
                            >
                              <option value="">{t('needSizing')}</option>
                              {entry.sizes.map((size) => (
                                <option key={size} value={size}>
                                  {size}
                                </option>
                              ))}
                            </select>
                          )}
                        </Option>
                        {entry.colors.length > 0 ? (
                          <Option
                            id={`${slugOf(key)}-color`}
                            label={`${t('color')} — ${item.name}`}
                            visible={t('color')}
                          >
                            {(id) => (
                              <select
                                id={id}
                                className={selectClass}
                                value={item.color ?? ''}
                                onChange={(e) =>
                                  updateOptions(key, { size: item.size, color: e.target.value })
                                }
                              >
                                <option value="">{t('anyColor')}</option>
                                {entry.colors.map((color) => (
                                  <option key={color} value={color}>
                                    {color}
                                  </option>
                                ))}
                              </select>
                            )}
                          </Option>
                        ) : null}
                      </>
                    ) : null}
                    <Option
                      id={`${slugOf(key)}-qty`}
                      label={`${t('quantity')} — ${item.name}`}
                      visible={t('quantity')}
                    >
                      {(id) => (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`− ${t('quantity')} — ${item.name}`}
                            onClick={() => setQuantity(key, item.quantity - 1)}
                            className="hover:bg-ink-50/10 grid size-11 place-items-center rounded-full"
                          >
                            <Minus aria-hidden="true" className="size-4" />
                          </button>
                          <Input
                            id={id}
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={MAX_QUANTITY}
                            value={item.quantity}
                            onChange={(e) => setQuantity(key, Number(e.target.value))}
                            className="w-20 text-center"
                          />
                          <button
                            type="button"
                            aria-label={`+ ${t('quantity')} — ${item.name}`}
                            onClick={() => setQuantity(key, item.quantity + 1)}
                            className="hover:bg-ink-50/10 grid size-11 place-items-center rounded-full"
                          >
                            <Plus aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      )}
                    </Option>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        aria-labelledby="quote-form-title"
        className="bg-ink-900 rounded-card h-fit space-y-5 p-6 sm:p-8 lg:sticky lg:top-24"
      >
        <h2 id="quote-form-title" className="eyebrow text-ink-300 font-mono">
          {t('formTitle')}
        </h2>
        <p className="text-ink-300 text-sm">{t('demoNotice')}</p>
        {errorCount > 0 ? (
          <p role="alert" className="text-accent-text font-semibold">
            {t('errorSummary', { count: errorCount })}
          </p>
        ) : null}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="name" label={t('name')} error={error('name')} required autoComplete="name" />
          <Field
            name="title"
            label={t('titleField')}
            error={error('title')}
            autoComplete="organization-title"
          />
          <Field
            name="agency"
            label={t('agency')}
            error={error('agency')}
            required
            autoComplete="organization"
          />
          <Field
            name="state"
            label={t('state')}
            error={error('state')}
            required
            autoComplete="address-level1"
          />
          <Field
            name="email"
            label={t('email')}
            error={error('email')}
            required
            type="email"
            autoComplete="email"
          />
          <Field
            name="phone"
            label={t('phone')}
            error={error('phone')}
            type="tel"
            autoComplete="tel"
          />
          <Field
            name="officers"
            label={t('officers')}
            error={error('officers')}
            required
            type="number"
            inputMode="numeric"
            min={1}
            defaultValue={String(totalUnits(items))}
          />
          <Field name="deadline" label={t('deadline')} error={error('deadline')} type="date" />
        </div>
        <FormField label={t('route')} error={error('route')} required>
          {({ id, describedBy, invalid }) => (
            <select
              id={id}
              name="route"
              defaultValue=""
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={selectClass}
            >
              <option value="" disabled>
                —
              </option>
              {PURCHASE_ROUTES.map((route) => (
                <option key={route} value={route}>
                  {t(`routes.${route}`)}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField label={t('message')} error={error('message')}>
          {({ id, describedBy, invalid }) => (
            <textarea
              id={id}
              name="message"
              rows={3}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={cn(selectClass, 'resize-y')}
            />
          )}
        </FormField>
        <Button type="submit" size="lg" className="w-full">
          {t('submit')}
        </Button>
      </form>
    </div>
  );
}

/** A DOM-safe id fragment from a line key (two lines of one product differ by size/color). */
function slugOf(key: string): string {
  return `opt-${key.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
}

function Option({
  id,
  label,
  visible,
  children,
}: {
  id: string;
  label: string;
  visible: string;
  children: (id: string) => ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-ink-300 text-xs font-medium">
        <span aria-hidden="true">{visible}</span>
        <span className="sr-only">{label}</span>
      </label>
      {children(id)}
    </div>
  );
}

function Field({
  name,
  label,
  error,
  required,
  ...input
}: {
  name: keyof QuoteRequest;
  label: string;
  error?: string | undefined;
  required?: boolean;
} & Omit<React.ComponentPropsWithoutRef<'input'>, 'name'>) {
  return (
    <FormField label={label} error={error} required={required}>
      {({ id, describedBy, invalid }) => (
        <Input
          id={id}
          name={name}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          {...input}
        />
      )}
    </FormField>
  );
}
