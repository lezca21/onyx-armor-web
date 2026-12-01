import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PUBLISHED_LOCALES, routing } from '@/i18n/routing';
import { SiteHeader } from '@/features/navigation/site-header';
import { QuoteStoreHydrator } from '@/features/quote/quote-store-hydrator';
import { MotionProvider } from '@/lib/motion/motion-provider';
import { fontVariables } from '../fonts';

/** Only published locales are generated; anything else is a static 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return PUBLISHED_LOCALES.map((locale) => ({ locale }));
}

interface Props {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Meta' });
  return {
    title: t('title'),
    description: t('description'),
    // The proposal must never be indexed (CLAUDE.md, content rules).
    robots: { index: false, follow: false },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Keeps every page under this layout statically rendered.
  setRequestLocale(locale);

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <NextIntlClientProvider>
          <QuoteStoreHydrator />
          <MotionProvider>
            <SiteHeader />
            {children}
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
