import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import { StatementContent } from '@/features/info/statement-content';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Terms' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** Summary of Onyx Armor's terms and conditions, with a link to the full text (T11.5). */
export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <StatementContent namespace="Terms" company={company} />
      </main>
    </PageTransition>
  );
}
