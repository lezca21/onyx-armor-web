import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import { contactDetails } from '@/domain/contact-message';
import { ContactContent } from '@/features/contact/contact-content';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Contact' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** Contact (F15): the same three areas as the header panel — message, information, location. */
export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Contact');

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="relative overflow-x-clip">
        <span
          aria-hidden="true"
          className="bg-impact pointer-events-none absolute -top-16 right-[4%] h-[30rem] w-2.5 rotate-[28deg]"
        />
        <div className="relative mx-auto max-w-[1440px] px-5 pt-32 pb-24 sm:px-8 lg:px-12 lg:pt-40">
          <div className="max-w-4xl space-y-5">
            <p className="eyebrow text-ink-300">{t('eyebrow')}</p>
            <h1 className="display text-7xl sm:text-9xl">{t('title')}</h1>
            <p className="text-ink-200 max-w-xl text-lg">{t('lead')}</p>
          </div>
          <ContactContent contact={contactDetails(company)} idPrefix="page" className="mt-20" />
        </div>
      </main>
    </PageTransition>
  );
}
