import { activeProfessions, isPublishable, productsForProfession } from '@/domain/catalog-rules';
import type { CatalogRepository } from '@/domain/ports/catalog-repository';
import type { Product, Profession } from '@/domain/product';

/** CatalogRepository over typed content files (docs/decisions.md D9). */
export class StaticCatalogRepository implements CatalogRepository {
  constructor(
    private readonly products: readonly Product[],
    private readonly professionOrder: readonly Profession[],
  ) {}

  async listProducts(): Promise<Product[]> {
    return this.products.filter(isPublishable);
  }

  async getProduct(slug: string): Promise<Product | undefined> {
    return this.products.find((p) => p.slug === slug && isPublishable(p));
  }

  async listByProfession(profession: Profession): Promise<Product[]> {
    return productsForProfession(this.products, profession);
  }

  async listProfessions(): Promise<Profession[]> {
    return activeProfessions(this.products, this.professionOrder);
  }
}
