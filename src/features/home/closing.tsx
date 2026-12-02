import { ArrowUpRight, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { RollingLabel } from '@/components/ui/button';
import type { Company } from '@/domain/company';
import { Link } from '@/i18n/navigation';

/**
 * 08 · Closing call to action: "Request a quote" as a giant rolling wordmark (Vonder), with the
 * phone number and the purchasing contract for agencies.
 */
export async function Closing({ company }: { company: Company }) {
  const t = await getTranslations('Closing');
  const hasNaspo = company.certifications.some((cert) => cert.id === 'naspo');

  return (
    <section
      aria-labelledby="closing-title"
      className="deferred-section bg-ink-950 text-ink-50 pt-24 pb-16 sm:pt-40"
    >
      <div className="px-5 sm:px-8 lg:px-12">
        <p className="eyebrow text-ink-300 mb-8 font-mono">{t('index')}</p>
        <h2 id="closing-title" data-reveal>
          <Link
            href="/quote/"
            className="group/button hover:text-accent-text flex items-end justify-between gap-4 transition-colors"
          >
            <span className="display text-[16vw] leading-[0.85] lg:text-[13vw]">
              <RollingLabel>{t('cta')}</RollingLabel>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="mb-[2vw] size-[8vw] shrink-0 transition-transform group-hover/button:rotate-45 motion-reduce:transition-none"
            />
          </Link>
        </h2>
        <div className="border-ink-50/20 mt-12 grid gap-8 border-t pt-8 md:grid-cols-3">
          <p className="text-ink-200 max-w-sm">{t('body')}</p>
          <a
            href={`tel:${company.phone.e164}`}
            className="display inline-flex min-h-11 items-center gap-3 text-3xl hover:underline"
          >
            <Phone aria-hidden="true" className="size-6" />
            {t('call', { phone: company.phone.display })}
          </a>
          {hasNaspo ? <p className="text-ink-300 text-sm md:text-right">{t('naspo')}</p> : null}
        </div>
      </div>
    </section>
  );
}
