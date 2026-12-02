import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PUBLISHED_LOCALES, routing } from '@/i18n/routing';
import { SiteFooter } from '@/features/navigation/site-footer';
import { SiteHeader } from '@/features/navigation/site-header';
import { QuoteStoreHydrator } from '@/features/quote/quote-store-hydrator';
import { MotionProvider } from '@/lib/motion/motion-provider';
import { PageMotion } from '@/lib/motion/page-motion';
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
  const t = await getTranslations('A11y');

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <a
          href="#main"
          className="focus:bg-ink-50 focus:text-ink-950 sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:px-4 focus:py-2 focus:font-semibold"
        >
          {t('skip')}
        </a>
        <NextIntlClientProvider>
          <QuoteStoreHydrator />
          <MotionProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
            <PageMotion />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
