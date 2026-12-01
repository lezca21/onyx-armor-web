import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Eyebrow, Heading, Text } from '@/components/ui/layout';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Home');

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 p-8 text-center">
      <Eyebrow>{t('eyebrow')}</Eyebrow>
      <Heading level={1} size="xl">
        {t('title')}
      </Heading>
      <Text tone="muted" className="max-w-md">
        {t('body')}
      </Text>
    </main>
  );
}
