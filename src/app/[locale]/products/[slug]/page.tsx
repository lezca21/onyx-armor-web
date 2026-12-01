import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import { pick, type Locale } from '@/domain/localized';
import type { Product } from '@/domain/product';
import { ProductDetail } from '@/features/product/product-detail';
import { PUBLISHED_LOCALES } from '@/i18n/routing';
import { getServices } from '@/infrastructure/container';
import { PageTransition } from '@/lib/motion/page-transition';

export const dynamicParams = false;

const RELATED_COUNT = 4;

export async function generateStaticParams() {
  const products = await getServices().catalog.listProducts();
  return PUBLISHED_LOCALES.flatMap((locale) => products.map((p) => ({ locale, slug: p.slug })));
}

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getServices().catalog.getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} — Onyx Armor`,
    description: pick(product.summary, locale as Locale),
  };
}

/** Other products of the same profession (carriers) or the other panels (panels). */
function relatedTo(product: Product, all: readonly Product[]): Product[] {
  return all
    .filter((p) => p.slug !== product.slug && p.kind === product.kind)
    .filter(
      (p) =>
        product.kind !== 'carrier' ||
        (p.kind === 'carrier' && p.professions.some((x) => product.professions.includes(x))),
    )
    .slice(0, RELATED_COUNT);
}

/** Schema.org Product without prices or reviews (none are published by Onyx). */
function jsonLd(product: Product, locale: Locale) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: pick(product.summary, locale),
    brand: { '@type': 'Brand', name: company.name },
    manufacturer: { '@type': 'Organization', name: company.legalName },
    ...(product.catalogNumber ? { sku: product.catalogNumber } : {}),
    image: product.images.map((img) => `${basePath}${img.src}`),
  };
}

/** Product page (F5): data through the catalog port, layout in features/product. */
export default async function ProductPage({ params }: { params: Params }) {
  const { locale: rawLocale, slug } = await params;
  setRequestLocale(rawLocale);
  const locale = rawLocale as Locale;
  const { catalog } = getServices();
  const [product, all] = await Promise.all([catalog.getProduct(slug), catalog.listProducts()]);
  if (!product) notFound();

  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd(product, locale)).replace(/</g, '\\u003c'),
          }}
        />
        <ProductDetail
          product={product}
          all={all}
          related={relatedTo(product, all)}
          company={company}
          locale={locale}
        />
      </main>
    </PageTransition>
  );
}
