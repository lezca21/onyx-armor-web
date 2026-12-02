import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/domain/localized';
import { isVerified } from '@/domain/nij';
import type { VerifiedPanelRow } from '@/features/home/verify-nij';
import { NijContent } from '@/features/info/nij-content';
import { getServices } from '@/infrastructure/container';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Nij' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** NIJ standards page (F8). Only verified 0101.06 panels are listed. */
export default async function NijPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await getServices().catalog.listProducts();
  const rows: VerifiedPanelRow[] = products.flatMap((p) =>
    p.kind === 'panel' && isVerified(p.nij) && p.nij.standard === '0101.06'
      ? [{ name: p.name, claim: p.nij }]
      : [],
  );
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <NijContent rows={rows} locale={locale as Locale} />
      </main>
    </PageTransition>
  );
}
