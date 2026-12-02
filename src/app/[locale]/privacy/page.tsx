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
  const t = await getTranslations({ locale, namespace: 'Privacy' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** Privacy statement of the proposal (T11.5). */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <StatementContent namespace="Privacy" company={company} />
      </main>
    </PageTransition>
  );
}
