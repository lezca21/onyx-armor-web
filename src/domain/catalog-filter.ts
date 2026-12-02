import type { Product, Profession } from './product';

/**
 * Catalog page filter (F15): every product on one page, narrowed to a category on demand.
 * Categories are the professions a carrier is made for, plus "panels" for ballistic panels.
 * Pure functions; the selected category lives in the URL (`?category=patrol`).
 */
export type CatalogCategory = Profession | 'panels';

/** The categories of one product (a carrier can serve several professions). */
export function categoriesOf(
  product: Pick<Product, 'kind'> & { professions?: readonly Profession[] },
): CatalogCategory[] {
  return product.kind === 'panel' ? ['panels'] : [...(product.professions ?? [])];
}

/** Reads `?category=…`; unknown values are ignored rather than trusted. */
export function parseCatalogCategory(
  search: string,
  available: readonly CatalogCategory[],
): CatalogCategory | null {
  const value = new URLSearchParams(search).get('category');
  return available.find((c) => c === value) ?? null;
}

/** Writes the category back as a query string ("" for "All"). */
export function serializeCatalogCategory(category: CatalogCategory | null): string {
  return category ? `?category=${category}` : '';
}

export interface Categorized {
  categories: readonly CatalogCategory[];
}

export function matchesCategory(item: Categorized, category: CatalogCategory | null): boolean {
  return category === null || item.categories.includes(category);
}

/** Categories that have at least one item, in the given display order, with their counts. */
export function categoryCounts(
  items: readonly Categorized[],
  order: readonly CatalogCategory[],
): { category: CatalogCategory; count: number }[] {
  return order
    .map((category) => ({
      category,
      count: items.filter((item) => item.categories.includes(category)).length,
    }))
    .filter(({ count }) => count > 0);
}
