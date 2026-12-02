import { getTranslations } from 'next-intl/server';
import { PageIntro } from '@/components/ui/page-intro';
import type { Company } from '@/domain/company';

/** Privacy and accessibility statements of the proposal (T11.5): a title and numbered points. */
export async function StatementContent({
  namespace,
  company,
}: {
  namespace: 'Privacy' | 'Accessibility';
  company: Company;
}) {
  const t = await getTranslations(namespace);
  const items = t.raw('items') as string[];
  const contact =
    namespace === 'Accessibility'
      ? (await getTranslations('Accessibility'))('contact', { email: company.email })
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
      </section>
    </>
  );
}
