import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

/** Horizontal page gutter and max width. */
export function Container({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12', className)}
      {...props}
    />
  );
}

const sectionVariants = cva('relative', {
  variants: {
    tone: {
      dark: 'bg-ink-950 text-ink-50',
      raised: 'bg-ink-900 text-ink-50',
      light: 'bg-bone text-ink-950',
    },
    space: {
      none: '',
      md: 'py-16 sm:py-24',
      lg: 'py-24 sm:py-36',
    },
  },
  defaultVariants: { tone: 'dark', space: 'md' },
});

/** A page band with a background tone and vertical rhythm. */
export function Section({
  tone,
  space,
  className,
  ...props
}: ComponentPropsWithoutRef<'section'> & VariantProps<typeof sectionVariants>) {
  return <section className={cn(sectionVariants({ tone, space }), className)} {...props} />;
}

const headingVariants = cva('display text-balance', {
  variants: {
    size: {
      hero: 'text-6xl sm:text-8xl lg:text-[9rem]',
      xl: 'text-5xl sm:text-7xl',
      lg: 'text-4xl sm:text-5xl',
      md: 'text-3xl sm:text-4xl',
      sm: 'text-2xl',
    },
  },
  defaultVariants: { size: 'lg' },
});

type HeadingLevel = 1 | 2 | 3 | 4;

/**
 * Semantic level and visual size are independent: the outline stays correct whatever the
 * design needs.
 */
export function Heading({
  level,
  size,
  className,
  children,
  ...props
}: Omit<ComponentPropsWithoutRef<'h2'>, 'children'> &
  VariantProps<typeof headingVariants> & { level: HeadingLevel; children: ReactNode }) {
  const Tag = `h${level}` as ElementType;
  return (
    <Tag className={cn(headingVariants({ size }), className)} {...props}>
      {children}
    </Tag>
  );
}

/** Small uppercase label above headings. */
export function Eyebrow({ className, ...props }: ComponentPropsWithoutRef<'p'>) {
  return <p className={cn('eyebrow text-ink-300', className)} {...props} />;
}

const textVariants = cva('', {
  variants: {
    size: { lg: 'text-lg sm:text-xl', md: 'text-base', sm: 'text-sm' },
    tone: { default: '', muted: 'text-ink-300', inherit: 'text-inherit' },
  },
  defaultVariants: { size: 'md', tone: 'default' },
});

export function Text({
  size,
  tone,
  className,
  ...props
}: ComponentPropsWithoutRef<'p'> & VariantProps<typeof textVariants>) {
  return <p className={cn(textVariants({ size, tone }), className)} {...props} />;
}
