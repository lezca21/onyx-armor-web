import { validateCatalog } from '@/domain/catalog-rules';
import { Product } from '@/domain/product';
import type { Profession } from '@/domain/product';
import { carriers } from './carriers';
import { panels } from './panels';

/** Display order of professions in navigation. */
export const PROFESSION_ORDER: readonly Profession[] = [
  'patrol',
  'concealable',
  'tactical',
  'fire-ems',
  'k9',
];

/**
 * The whole catalog, parsed and checked once at build time. Any schema error or integrity
 * issue (e.g. a published panel without a verified NIJ claim) stops the build.
 */
function loadCatalog(): Product[] {
  const products = [...carriers, ...panels].map((p) => Product.parse(p));
  const issues = validateCatalog(products);
  if (issues.length > 0) {
    throw new Error(
      `Catalog has ${issues.length} issue(s):\n${issues.map((i) => `- ${i.slug}: ${i.message}`).join('\n')}`,
    );
  }
  return products;
}

export const catalog: readonly Product[] = loadCatalog();
