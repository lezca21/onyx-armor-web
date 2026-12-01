import { setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/domain/localized';
import { Hero } from '@/features/home/hero';
import { PageTransition } from '@/lib/motion/page-transition';

/** Home. Sections after the hero arrive in F9 (benchmark order, max. 10 blocks). */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <Hero locale={locale as Locale} />
      </main>
    </PageTransition>
  );
}
