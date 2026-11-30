import { isVerified } from './nij';
import type { Product, Profession } from './product';

export type CatalogIssue = { slug: string; message: string };

/** A product may be shown only when published and, for panels, NIJ-verified. */
export function isPublishable(product: Product): boolean {
  if (product.status !== 'published') return false;
  return product.kind === 'panel' ? isVerified(product.nij) : true;
}

/**
 * Integrity rules checked at build time. Any issue fails the production build
 * (docs/decisions.md D10).
 */
export function validateCatalog(products: readonly Product[]): CatalogIssue[] {
  const issues: CatalogIssue[] = [];
  const bySlug = new Map<string, Product>();

  for (const product of products) {
    if (bySlug.has(product.slug)) {
      issues.push({ slug: product.slug, message: 'Duplicate slug' });
    }
    bySlug.set(product.slug, product);
  }

  for (const product of products) {
    if (product.kind === 'panel' && product.status === 'published' && !isVerified(product.nij)) {
      issues.push({ slug: product.slug, message: 'Published panel without a verified NIJ claim' });
    }
    if (product.kind === 'carrier') {
      for (const panel of product.compatiblePanels) {
        const target = bySlug.get(panel);
        if (!target || target.kind !== 'panel') {
          issues.push({ slug: product.slug, message: `Unknown compatible panel "${panel}"` });
        }
      }
    }
  }
  return issues;
}

/** Published products for a profession (panels are not tied to a profession). */
export function productsForProfession(products: readonly Product[], profession: Profession) {
  return products.filter(
    (p) => isPublishable(p) && p.kind === 'carrier' && p.professions.includes(profession),
  );
}

/** Professions that have at least one published product (drives navigation). */
export function activeProfessions(
  products: readonly Product[],
  order: readonly Profession[],
): Profession[] {
  return order.filter((profession) => productsForProfession(products, profession).length > 0);
}
