import { PageTransition } from '@/lib/motion/page-transition';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Eyebrow, Heading, Text } from '@/components/ui/layout';
import { Reveal } from '@/lib/motion/reveal';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');

  return (
    <PageTransition>
      <main
        id="main"
        tabIndex={-1}
        className="flex min-h-dvh flex-col items-center justify-center p-8 text-center"
      >
        <Reveal preset="stagger" className="flex flex-col items-center gap-5">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <Heading level={1} size="xl">
            {t('title')}
          </Heading>
          <Text tone="muted" className="max-w-md">
            {t('body')}
          </Text>
        </Reveal>
      </main>
    </PageTransition>
  );
}
