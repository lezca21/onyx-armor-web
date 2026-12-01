import type { Product, Profession } from '../product';

/**
 * Read access to the catalog. Pages depend on this port, never on where the data lives
 * (typed files today, a CMS later — docs/decisions.md D9). Only publishable products are returned.
 */
export interface CatalogRepository {
  listProducts(): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | undefined>;
  listByProfession(profession: Profession): Promise<Product[]>;
  listProfessions(): Promise<Profession[]>;
}
