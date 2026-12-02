'use client';

import { useState } from 'react';
import { MessageSquareText, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { ButtonArrow, buttonVariants } from '@/components/ui/button';
import type { ContactDetails } from '@/domain/contact-message';
import { cn } from '@/lib/cn';
import { ContactContent } from './contact-content';

/**
 * The red "Contact us" button of the header (F15) and the panel it opens: a navy curtain that
 * drops from the top with the three contact areas. Focus trap, Escape and scroll lock come from
 * Radix; the open/close motion is CSS (data-state) and is skipped under reduced motion.
 */
export function ContactPanel({ contact }: { contact: ContactDetails }) {
  const t = useTranslations('Contact');
  const [open, setOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        className={cn(buttonVariants({ variant: 'primary' }), 'max-sm:size-11 max-sm:px-0')}
      >
        <MessageSquareText aria-hidden="true" className="size-5 sm:hidden" />
        <span className="max-sm:sr-only">{t('open')}</span>
        <ButtonArrow className="max-sm:hidden" />
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="bg-ink-950/60 fixed inset-0 z-40 backdrop-blur-sm data-[state=closed]:animate-[fade-out_250ms_ease-in] data-[state=open]:animate-[fade-in_300ms_ease-out]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="bg-ink-950 text-ink-50 fixed inset-0 z-50 overflow-y-auto overscroll-contain data-[state=closed]:animate-[curtain-out_380ms_var(--ease-in-out-quad)] data-[state=open]:animate-[curtain-in_650ms_var(--ease-out-quart)]"
          data-lenis-prevent
        >
          {/* Impact-red slash: the brand manual's diagonal accent. */}
          <span
            aria-hidden="true"
            className="bg-impact pointer-events-none absolute -top-24 right-[5%] h-[30rem] w-2.5 rotate-[28deg] opacity-80"
          />
          <div className="relative mx-auto max-w-[1440px] px-5 pt-8 pb-16 sm:px-8 lg:px-12 lg:pt-12">
            <div className="flex items-start justify-between gap-6">
              <div className="space-y-4 motion-safe:animate-[rise-in_700ms_var(--ease-out-quart)_150ms_both]">
                <p className="eyebrow text-ink-300">{t('eyebrow')}</p>
                <DialogPrimitive.Title className="display text-6xl sm:text-8xl lg:text-9xl">
                  {t('title')}
                </DialogPrimitive.Title>
                <p className="text-ink-200 max-w-xl text-lg">{t('lead')}</p>
              </div>
              <DialogPrimitive.Close
                aria-label={t('close')}
                className="border-ink-600 hover:bg-ink-50 hover:text-ink-950 grid size-12 shrink-0 place-items-center rounded-sm border transition-colors"
              >
                <X aria-hidden="true" className="size-6" />
              </DialogPrimitive.Close>
            </div>
            <ContactContent
              contact={contact}
              idPrefix="panel"
              className="mt-14 motion-safe:animate-[rise-in_700ms_var(--ease-out-quart)_280ms_both]"
            />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
