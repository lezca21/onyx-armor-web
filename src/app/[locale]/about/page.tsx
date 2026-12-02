import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import type { Locale } from '@/domain/localized';
import { AboutContent } from '@/features/info/about-content';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'About' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** About Onyx Armor (T11.1). */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <AboutContent company={company} locale={locale as Locale} />
      </main>
    </PageTransition>
  );
}
