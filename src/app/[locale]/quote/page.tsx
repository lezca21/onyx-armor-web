import { PageTransition } from '@/lib/motion/page-transition';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Container, Heading, Section } from '@/components/ui/layout';
import { QuoteView } from '@/features/quote/quote-view';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Quote' });
  return { title: `${t('title')} — Onyx Armor` };
}

export default async function QuotePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Quote');

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="pt-16">
        <Section space="md">
          <Container className="space-y-10">
            <Heading level={1} size="xl">
              {t('title')}
            </Heading>
            <QuoteView />
          </Container>
        </Section>
      </main>
    </PageTransition>
  );
}
