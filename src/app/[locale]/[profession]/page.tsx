import { PageTransition, productImageTransitionName } from '@/lib/motion/page-transition';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container, Eyebrow, Heading, Section } from '@/components/ui/layout';
import { ProductCard } from '@/components/ui/product-card';
import type { Locale } from '@/domain/localized';
import { Profession, toSummary } from '@/domain/product';
import { acceptedPanelClaims, distinctLevels } from '@/domain/protection';
import { AddToQuoteButton } from '@/features/quote/add-to-quote-button';
import { Link } from '@/i18n/navigation';
import { PUBLISHED_LOCALES } from '@/i18n/routing';
import { getServices } from '@/infrastructure/container';

export const dynamicParams = false;

/** One page per profession that has published products, per published locale. */
export async function generateStaticParams() {
  const professions = await getServices().catalog.listProfessions();
  return PUBLISHED_LOCALES.flatMap((locale) =>
    professions.map((profession) => ({ locale, profession })),
  );
}

type Params = Promise<{ locale: string; profession: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, profession } = await params;
  const tp = await getTranslations({ locale, namespace: 'Professions' });
  return { title: `${tp(profession)} — Onyx Armor` };
}

/** Minimal profession page (T3.6): filters, editorial header and guidance arrive in F7. */
export default async function ProfessionPage({ params }: { params: Params }) {
  const { locale, profession: raw } = await params;
  setRequestLocale(locale);
  const parsed = Profession.safeParse(raw);
  if (!parsed.success) notFound();
  const profession = parsed.data;

  const { catalog } = getServices();
  const [t, tp, ta, products, all] = await Promise.all([
    getTranslations('Catalog'),
    getTranslations('Professions'),
    getTranslations('A11y'),
    catalog.listByProfession(profession),
    catalog.listProducts(),
  ]);

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="pt-16">
        <Section space="md">
          <Container className="space-y-6">
            <Breadcrumbs
              label={ta('breadcrumb')}
              items={[{ label: 'Onyx Armor', href: '/' }, { label: tp(profession) }]}
              renderLink={(href, children) => <Link href={href}>{children}</Link>}
            />
            <Eyebrow>{t('products', { count: products.length })}</Eyebrow>
            <Heading level={1} size="xl">
              {tp(profession)}
            </Heading>
          </Container>
        </Section>
        <Section tone="light" space="md">
          <Container>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product, index) => {
                const levels =
                  product.kind === 'carrier'
                    ? distinctLevels(acceptedPanelClaims(product, all), '0101.06')
                    : [];
                return (
                  <li key={product.slug}>
                    <ProductCard
                      product={toSummary(product)}
                      locale={locale as Locale}
                      eyebrow={product.kind === 'panel' ? t('panel') : t('carrier')}
                      badge={
                        levels.length > 0 ? (
                          <p className="text-ink-600 text-xs font-semibold">
                            {t('accepts', { levels: levels.join(', ') })}
                          </p>
                        ) : undefined
                      }
                      link={(children, className) => (
                        <Link href={`/products/${product.slug}/`} className={className}>
                          {children}
                        </Link>
                      )}
                      imagePriority={index < 3}
                      imageTransitionName={productImageTransitionName(product.slug)}
                      action={<AddToQuoteButton slug={product.slug} name={product.name} />}
                    />
                  </li>
                );
              })}
            </ul>
          </Container>
        </Section>
      </main>
    </PageTransition>
  );
}
