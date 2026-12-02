import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { ArrowUpRight } from 'lucide-react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Variants are configuration, not branches in the component (open/closed principle).
 * Square-cornered buttons with a condensed label (client reference, Dec 2026). `primary` is the
 * only element that uses the accent red and carries the ↗ arrow by default.
 */
export const buttonVariants = cva(
  'group/button relative inline-flex min-h-11 items-center justify-center gap-2.5 overflow-hidden rounded-sm font-display font-medium tracking-wide whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-ink-50 hover:bg-accent-hover',
        secondary: 'border-[1.5px] border-ink-50 text-ink-50 hover:bg-ink-50 hover:text-ink-950',
        ghost: 'text-ink-50 hover:bg-ink-50/10',
        inverse: 'bg-ink-50 text-ink-950 hover:bg-bone',
      },
      size: {
        md: 'px-5 py-2 text-base',
        lg: 'px-7 py-3 text-lg',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

/** The ↗ arrow of the red buttons; nudges up and right on hover. */
export function ButtonArrow({ className }: { className?: string }) {
  return (
    <ArrowUpRight
      aria-hidden="true"
      strokeWidth={2.25}
      className={cn(
        'size-[1.1em] shrink-0 transition-transform duration-300 ease-(--ease-out-quart) group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5 motion-reduce:transition-none',
        className,
      )}
    />
  );
}

/**
 * The label rolls up on hover (Vonder-style): two copies stacked, the second one is
 * aria-hidden so screen readers read the label once. Pure CSS; disabled by reduced motion.
 */
function RollingLabel({ children }: { children: ReactNode }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-300 ease-(--ease-out-quart) group-hover/button:-translate-y-full motion-reduce:transition-none">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-(--ease-out-quart) group-hover/button:translate-y-0 motion-reduce:transition-none"
      >
        {children}
      </span>
    </span>
  );
}

type ButtonProps = ComponentPropsWithoutRef<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (e.g. a link) with button styles instead of a <button>. */
    asChild?: boolean;
    /** Trailing icon. Primary buttons default to the ↗ arrow. */
    icon?: ReactNode;
  };

export function Button({
  asChild = false,
  variant,
  size,
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }
  const trailing = icon ?? ((variant ?? 'primary') === 'primary' ? <ButtonArrow /> : null);
  return (
    <button type="button" className={classes} {...props}>
      <RollingLabel>{children}</RollingLabel>
      {trailing}
    </button>
  );
}

export { RollingLabel };
