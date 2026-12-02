import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/layout';
import type { Company } from '@/domain/company';
import type { BallisticPanel } from '@/domain/product';
import { CountUp } from './count-up';

/**
 * 04 · Numbers (Vonder's numeric specs): four large figures, each one taken from Onyx data —
 * the warranty, the fit guarantee, a datasheet areal density and the factory year.
 */
export async function Numbers({
  company,
  lightPanel,
}: {
  company: Company;
  lightPanel: BallisticPanel;
}) {
  const t = await getTranslations('Numbers');
  const facility = company.facts.find((fact) => fact.id === 'facility' && fact.confirmed);
  const items = [
    { value: company.warranty.panelsMonths, unit: t('warrantyUnit'), label: t('warranty') },
    { value: company.warranty.fitGuaranteeDays, unit: t('fitUnit'), label: t('fit') },
    ...(lightPanel.arealDensityPsf
      ? [
          {
            value: lightPanel.arealDensityPsf,
            decimals: 2,
            unit: t('densityUnit'),
            label: t('density'),
          },
        ]
      : []),
    ...(facility
      ? [
          {
            value: Number(facility.value.en),
            from: 1990,
            unit: t('factoryUnit'),
            label: t('factory'),
          },
        ]
      : []),
  ];

  return (
    <section
      aria-labelledby="numbers-title"
      className="deferred-section bg-ink-950 text-ink-50 py-20 sm:py-32"
    >
      <Container>
        <h2 id="numbers-title" className="eyebrow text-ink-300 mb-12 font-mono">
          {t('index')}
        </h2>
        <dl className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.label}
              data-reveal
              className="border-ink-50/20 flex flex-col gap-3 border-t pt-6"
            >
              <dt className="text-ink-300 order-2 text-sm">{item.label}</dt>
              <dd className="order-1 flex items-baseline gap-2">
                <span className="display text-[5.5rem] leading-none sm:text-[7rem]">
                  <CountUp value={item.value} from={item.from} decimals={item.decimals} />
                </span>
                <span className="eyebrow text-ink-300 font-mono">{item.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
