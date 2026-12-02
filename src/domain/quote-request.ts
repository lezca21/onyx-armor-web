import { z } from 'zod';
import type { QuoteItem } from './quote';

/** How the agency expects to buy (benchmark: agencies buy through contracts and POs). */
export const PURCHASE_ROUTES = ['naspo', 'purchase-order', 'other'] as const;
export type PurchaseRoute = (typeof PURCHASE_ROUTES)[number];

/**
 * The quote request form (F6). Error messages are keys, translated by the UI. The request is a
 * demo: it is validated and summarized in the browser and never sent anywhere.
 */
export const QuoteRequest = z.object({
  name: z.string().trim().min(2, 'required'),
  title: z.string().trim().max(80).optional().or(z.literal('')),
  agency: z.string().trim().min(2, 'required'),
  state: z.string().trim().min(2, 'required'),
  email: z.email('email'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s().-]{6,}$/, 'phone')
    .optional()
    .or(z.literal('')),
  officers: z.coerce.number('number').int('number').min(1, 'number').max(100000, 'number'),
  deadline: z.iso.date('date').optional().or(z.literal('')),
  route: z.enum(PURCHASE_ROUTES, 'required'),
  message: z.string().trim().max(2000).optional().or(z.literal('')),
});
export type QuoteRequest = z.infer<typeof QuoteRequest>;

export type FieldErrors = Partial<Record<keyof QuoteRequest, string>>;

/** Validates raw form values; returns the request or one error key per invalid field. */
export function validateQuoteRequest(
  values: Record<string, unknown>,
): { ok: true; request: QuoteRequest } | { ok: false; errors: FieldErrors } {
  const parsed = QuoteRequest.safeParse(values);
  if (parsed.success) return { ok: true, request: parsed.data };
  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as keyof QuoteRequest;
    errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}

/** A local reference so the confirmation can be printed and quoted later. Not a real order. */
export function demoReference(date: Date, random: number): string {
  const day = date.toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = Math.floor(random * 36 ** 4)
    .toString(36)
    .toUpperCase()
    .padStart(4, '0');
  return `DEMO-${day}-${suffix}`;
}

export interface SummaryLabels {
  heading: string;
  reference: string;
  notice: string;
  items: string;
  needSizing: string;
  fields: Record<keyof QuoteRequest, string>;
  routes: Record<PurchaseRoute, string>;
}

/** Plain-text summary for the "Download summary" button (and tests). */
export function quoteSummaryText(
  request: QuoteRequest,
  items: readonly QuoteItem[],
  reference: string,
  labels: SummaryLabels,
): string {
  const lines = items.map((item) => {
    if (item.kind === 'configuredCarrier') {
      return `- ${item.quantity} × ${item.name} (${item.summary.join(', ')})`;
    }
    const options = [item.size ?? labels.needSizing, item.color].filter(Boolean).join(', ');
    return `- ${item.quantity} × ${item.name} (${options})`;
  });
  const field = (key: keyof QuoteRequest, value: string | number | undefined) =>
    value === undefined || value === '' ? [] : [`${labels.fields[key]}: ${value}`];

  return [
    labels.heading,
    `${labels.reference}: ${reference}`,
    labels.notice,
    '',
    `${labels.items}:`,
    ...lines,
    '',
    ...field('name', request.name),
    ...field('title', request.title),
    ...field('agency', request.agency),
    ...field('state', request.state),
    ...field('email', request.email),
    ...field('phone', request.phone),
    ...field('officers', request.officers),
    ...field('deadline', request.deadline),
    ...field('route', labels.routes[request.route]),
    ...field('message', request.message),
  ].join('\n');
}
