'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { DropdownMenu } from 'radix-ui';
import { LOCALES } from '@/domain/localized';
import { PUBLISHED_LOCALES } from '@/i18n/routing';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * Language selector ("EN ▾"). Only published locales are links; Spanish shows as
 * "coming soon" until F12 so /es never serves English text (docs/decisions.md D13).
 */
export function LanguageMenu() {
  const t = useTranslations('Nav');
  const locale = useLocale();
  const pathname = usePathname();
  const current = t(`languages.${locale as 'en' | 'es'}`);

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className="font-display hover:bg-ink-50/10 data-[state=open]:bg-ink-50/10 inline-flex min-h-11 items-center gap-1 rounded-sm px-2.5 text-[1.15rem] font-medium tracking-wide uppercase">
        <span aria-hidden="true">{locale}</span>
        <span className="sr-only">{t('language', { current })}</span>
        <ChevronDown aria-hidden="true" className="size-4" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="bg-ink-950 border-ink-700 text-ink-50 z-40 min-w-48 rounded-sm border p-1.5 shadow-2xl shadow-black/60"
        >
          {LOCALES.map((code) => {
            const label = t(`languages.${code}`);
            const published = PUBLISHED_LOCALES.includes(code);
            if (!published) {
              return (
                <DropdownMenu.Item
                  key={code}
                  disabled
                  className="text-ink-300 flex min-h-11 items-center justify-between gap-4 rounded-sm px-3 text-sm"
                >
                  {label}
                  <span className="font-mono text-[0.65rem] tracking-widest uppercase">
                    {t('soon')}
                  </span>
                </DropdownMenu.Item>
              );
            }
            return (
              <DropdownMenu.Item key={code} asChild>
                <Link
                  href={pathname}
                  locale={code}
                  aria-current={code === locale ? 'true' : undefined}
                  className="data-[highlighted]:bg-ink-50/10 flex min-h-11 items-center justify-between gap-4 rounded-sm px-3 text-sm font-semibold outline-none"
                >
                  {label}
                  {code === locale ? <Check aria-hidden="true" className="size-4" /> : null}
                </Link>
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
