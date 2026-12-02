import { FileDown } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { InfoBlock, PageIntro } from '@/components/ui/page-intro';
import { image } from '@/content/images';
import type { Company } from '@/domain/company';
import { pick, type Locale } from '@/domain/localized';
import type { Product } from '@/domain/product';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Onyx documents in public/downloads (imported from the legacy site). */
const DOCS = [
  { key: 'sizing', href: '/downloads/sizing-instructions.pdf' },
  { key: 'refit', href: '/downloads/refit-form.pdf' },
  { key: 'warranty', href: '/downloads/warranty.pdf' },
] as const;

function DownloadLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={`${basePath}${href}`}
      className="group flex min-h-11 items-center justify-between gap-4 py-4 text-lg"
    >
      <span className="group-hover:underline">{label}</span>
      <FileDown aria-hidden="true" className="size-5 shrink-0" />
    </a>
  );
}

/**
 * Support (T11.4): how officers are measured, the fit guarantee, the warranty, storage and care
 * — all from the Onyx sizing instructions and limited warranty — and every download.
 */
export async function SupportContent({
  company,
  products,
  locale,
}: {
  company: Company;
  products: Product[];
  locale: Locale;
}) {
  const t = await getTranslations('Support');
  const photo = image('editorial/model-04');
  const measures = t.raw('measures') as { title: string; body: string }[];
  const care = t.raw('care') as string[];
  const { warranty } = company;
  const sections = [
    { id: 'sizing', label: t('sizingIndex') },
    { id: 'fit', label: t('fitIndex', { days: warranty.fitGuaranteeDays }) },
    { id: 'warranty', label: t('warrantyIndex') },
    { id: 'care', label: t('careIndex') },
    { id: 'downloads', label: t('downloadsIndex') },
  ];

  return (
    <>
      <PageIntro
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        photo={{ src: photo.src, alt: pick(photo.alt, locale) }}
      >
        <nav aria-label={t('nav')}>
          <ul className="flex flex-wrap gap-2 pt-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="border-ink-50/40 hover:border-ink-50 inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageIntro>

      <InfoBlock id="sizing" index={t('sizingIndex')}>
        <p className="text-ink-200 max-w-2xl text-lg">{t('sizingBody')}</p>
        <ol className="rounded-card bg-ink-700 grid gap-px overflow-hidden sm:grid-cols-2 xl:grid-cols-3">
          {measures.map((m, i) => (
            <li key={m.title} data-reveal className="bg-ink-950 space-y-3 p-6">
              <p className="text-ink-400 font-mono text-sm">{String(i + 1).padStart(2, '0')}</p>
              <p className="display text-3xl">{m.title}</p>
              <p className="text-ink-200">{m.body}</p>
            </li>
          ))}
        </ol>
      </InfoBlock>

      <InfoBlock id="fit" index={t('fitIndex', { days: warranty.fitGuaranteeDays })} tone="light">
        <p className="display text-[8rem] leading-none sm:text-[12rem]">
          {warranty.fitGuaranteeDays}
        </p>
        <p className="text-ink-800 max-w-2xl text-xl">
          {t('fitBody', { days: warranty.fitGuaranteeDays })}
        </p>
      </InfoBlock>

      <InfoBlock id="warranty" index={t('warrantyIndex')}>
        <ul className="divide-ink-700 border-ink-700 max-w-3xl divide-y border-y text-lg">
          <li className="py-5">{t('warrantyPanels', { months: warranty.panelsMonths })}</li>
          <li className="py-5">{t('warrantyCarriers', { months: warranty.carriersMonths })}</li>
          <li className="py-5">{t('warrantyReturns')}</li>
        </ul>
      </InfoBlock>

      <InfoBlock id="care" index={t('careIndex')}>
        <ul className="divide-ink-700 border-ink-700 max-w-3xl divide-y border-y text-lg">
          {care.map((line) => (
            <li key={line} className="py-5">
              {line}
            </li>
          ))}
        </ul>
      </InfoBlock>

      <InfoBlock id="downloads" index={t('downloadsIndex')}>
        <div className="grid gap-12 lg:grid-cols-2">
          <ul className="divide-ink-700 border-ink-700 divide-y border-y">
            {DOCS.map((doc) => (
              <li key={doc.key}>
                <DownloadLink href={doc.href} label={t(`docs.${doc.key}`)} />
              </li>
            ))}
          </ul>
          <div>
            <h3 className="eyebrow text-ink-300 mb-2 font-mono">{t('datasheets')}</h3>
            <ul className="divide-ink-700 border-ink-700 divide-y border-y">
              {products.flatMap((p) =>
                p.datasheet
                  ? [
                      <li key={p.slug}>
                        <DownloadLink
                          href={p.datasheet.href}
                          label={pick(p.datasheet.label, locale)}
                        />
                      </li>,
                    ]
                  : [],
              )}
            </ul>
          </div>
        </div>
      </InfoBlock>
    </>
  );
}
