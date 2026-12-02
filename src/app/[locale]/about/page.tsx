import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { aboutPage } from '@/content/about';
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

/** About Onyx Armor (F15): Onyx's own About text, re-laid out. */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <AboutContent page={aboutPage} locale={locale as Locale} />
      </main>
    </PageTransition>
  );
}
