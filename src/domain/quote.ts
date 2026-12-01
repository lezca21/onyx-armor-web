import { z } from 'zod';

/** Max units of one line; agencies order in volume, but this catches typos (e.g. 10000). */
export const MAX_QUANTITY = 999;

const Quantity = z.number().int().min(1).max(MAX_QUANTITY);

/** A catalog product. Size and color are optional: "Need sizing help" is the default. */
export const ProductQuoteItem = z.object({
  kind: z.literal('product'),
  slug: z.string().min(1),
  name: z.string().min(1),
  size: z.string().min(1).optional(),
  color: z.string().min(1).optional(),
  quantity: Quantity,
});

/** A carrier designed in the 3D configurator (F10), identified by its configuration id. */
export const ConfiguredCarrierQuoteItem = z.object({
  kind: z.literal('configuredCarrier'),
  configId: z.string().min(1),
  name: z.string().min(1),
  summary: z.array(z.string().min(1)),
  shareUrl: z.url(),
  quantity: Quantity,
});

export const QuoteItem = z.discriminatedUnion('kind', [
  ProductQuoteItem,
  ConfiguredCarrierQuoteItem,
]);
export type QuoteItem = z.infer<typeof QuoteItem>;
export type ProductQuoteItem = z.infer<typeof ProductQuoteItem>;

/** Stable identity of a line: the same product with another size or color is another line. */
export function lineKey(item: QuoteItem): string {
  return item.kind === 'product'
    ? `product:${item.slug}:${item.size ?? ''}:${item.color ?? ''}`
    : `config:${item.configId}`;
}

const clampQuantity = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(n)));

/** Adds an item, merging quantities with an identical existing line. Pure. */
export function addItem(items: readonly QuoteItem[], item: QuoteItem): QuoteItem[] {
  const key = lineKey(item);
  const existing = items.find((i) => lineKey(i) === key);
  if (!existing) return [...items, { ...item, quantity: clampQuantity(item.quantity) }];
  return items.map((i) =>
    lineKey(i) === key ? { ...i, quantity: clampQuantity(i.quantity + item.quantity) } : i,
  );
}

export function setQuantity(
  items: readonly QuoteItem[],
  key: string,
  quantity: number,
): QuoteItem[] {
  return items.map((i) => (lineKey(i) === key ? { ...i, quantity: clampQuantity(quantity) } : i));
}

/** Changes size/color of a product line, merging into an identical line if one appears. */
export function updateProductOptions(
  items: readonly QuoteItem[],
  key: string,
  options: { size?: string | undefined; color?: string | undefined },
): QuoteItem[] {
  const target = items.find((i) => lineKey(i) === key);
  if (!target || target.kind !== 'product') return [...items];
  const updated: ProductQuoteItem = { ...target, ...options };
  if (!options.size) delete updated.size;
  if (!options.color) delete updated.color;
  return addItem(removeItem(items, key), updated);
}

export function removeItem(items: readonly QuoteItem[], key: string): QuoteItem[] {
  return items.filter((i) => lineKey(i) !== key);
}

/** Total units across lines (shown in the header counter). */
export function totalUnits(items: readonly QuoteItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

/**
 * Validates data read back from browser storage. Anything invalid (tampered, older shape) is
 * dropped line by line instead of breaking the page.
 */
export function sanitizeStoredItems(value: unknown): QuoteItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw) => {
    const parsed = QuoteItem.safeParse(raw);
    return parsed.success ? [parsed.data] : [];
  });
}
