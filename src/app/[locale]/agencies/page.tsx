import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import type { Locale } from '@/domain/localized';
import { AgenciesContent } from '@/features/info/agencies-content';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Agencies' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** For agencies (T11.2). */
export default async function AgenciesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <AgenciesContent company={company} locale={locale as Locale} />
      </main>
    </PageTransition>
  );
}
