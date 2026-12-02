import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { PageIntro } from '@/components/ui/page-intro';
import type { Company } from '@/domain/company';

/** Official terms on the current Onyx site, summarised on the Terms page. */
export const OFFICIAL_TERMS_URL = 'https://onyxarmor.com/terms-and-conditions/';

/**
 * Legal statements (T11.5): a title and numbered points. Privacy and accessibility describe the
 * proposal; Terms summarises Onyx's published terms and links to the full text (the source).
 */
export async function StatementContent({
  namespace,
  company,
}: {
  namespace: 'Privacy' | 'Accessibility' | 'Terms';
  company: Company;
}) {
  const t = await getTranslations(namespace);
  const items = t.raw('items') as string[];
  const contact =
    namespace === 'Accessibility'
      ? (await getTranslations('Accessibility'))('contact', { email: company.email })
      : undefined;
  const source =
    namespace === 'Terms'
      ? { text: t('source'), link: t('sourceLink'), href: OFFICIAL_TERMS_URL }
      : undefined;

  return (
    <>
      <PageIntro eyebrow={t('eyebrow')} title={t('title')} />
      <section className="border-ink-700 border-t px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <ol className="divide-ink-700 border-ink-700 max-w-4xl divide-y border-b">
          {items.map((item, i) => (
            <li key={item} className="grid grid-cols-[3rem_1fr] gap-4 py-6 text-lg sm:text-xl">
              <span className="text-ink-300 font-mono text-sm leading-8">
                {String(i + 1).padStart(2, '0')}
              </span>
              {item}
            </li>
          ))}
        </ol>
        {contact ? <p className="text-ink-200 mt-10 text-lg">{contact}</p> : null}
        {source ? (
          <div className="mt-10 max-w-4xl space-y-3">
            <p className="text-ink-300">{source.text}</p>
            <a
              href={source.href}
              rel="noopener"
              className="hover:text-accent-text inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4"
            >
              {source.link}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        ) : null}
      </section>
    </>
  );
}
