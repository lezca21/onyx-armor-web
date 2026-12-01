'use client';

import { Accordion as AccordionPrimitive, Dialog as DialogPrimitive } from 'radix-ui';
import { Plus, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/* ── Accordion ─────────────────────────────────────────────────────────────── */

export interface AccordionItemData {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

/** Single-open accordion (FAQ, "What you will love"). Keyboard support comes from Radix. */
export function Accordion({
  items,
  className,
}: {
  items: AccordionItemData[];
  className?: string;
}) {
  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      className={cn('divide-ink-700 divide-y', className)}
    >
      {items.map((item) => (
        <AccordionPrimitive.Item key={item.id} value={item.id}>
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="group flex min-h-11 w-full items-center justify-between gap-4 py-5 text-left text-lg font-medium">
              {item.title}
              <Plus
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform duration-300 group-data-[state=open]:rotate-45 motion-reduce:transition-none"
              />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="text-ink-300 pb-5">
            {item.content}
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}

/* ── Dialog ────────────────────────────────────────────────────────────────── */

interface DialogProps {
  trigger: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  /** `sheet` slides from the bottom on mobile (filters); `full` covers the screen (menu). */
  variant?: 'center' | 'sheet' | 'full';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const PANEL: Record<NonNullable<DialogProps['variant']>, string> = {
  center: 'top-1/2 left-1/2 w-[min(92vw,40rem)] -translate-x-1/2 -translate-y-1/2 rounded-card',
  sheet: 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-card',
  full: 'inset-0',
};

/** Accessible modal: focus trap, Escape to close and scroll lock come from Radix. */
export function Dialog({
  trigger,
  title,
  description,
  children,
  variant = 'center',
  open,
  onOpenChange,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="bg-ink-950/70 fixed inset-0 z-40 backdrop-blur-sm" />
        <DialogPrimitive.Content
          className={cn(
            'bg-ink-900 text-ink-50 fixed z-50 overflow-y-auto p-6 shadow-2xl',
            PANEL[variant],
          )}
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <DialogPrimitive.Title className="display text-3xl">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              className="hover:bg-ink-50/10 grid size-11 shrink-0 place-items-center rounded-full"
              aria-label="Close"
            >
              <X aria-hidden="true" className="size-5" />
            </DialogPrimitive.Close>
          </div>
          {description ? (
            <DialogPrimitive.Description className="text-ink-300 mb-4">
              {description}
            </DialogPrimitive.Description>
          ) : null}
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
