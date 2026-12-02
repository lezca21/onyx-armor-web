import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import type { Locale } from '@/domain/localized';
import { SupportContent } from '@/features/info/support-content';
import { getServices } from '@/infrastructure/container';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Support' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** Support: sizing, fit guarantee, warranty, care and downloads (T11.4). */
export default async function SupportPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await getServices().catalog.listProducts();
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <SupportContent company={company} products={products} locale={locale as Locale} />
      </main>
    </PageTransition>
  );
}
