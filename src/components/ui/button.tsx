import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Variants are configuration, not branches in the component (open/closed principle).
 * `primary` is the only element that uses the accent red: reserve it for "Request a quote".
 */
export const buttonVariants = cva(
  'group/button relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-ink-50 hover:bg-accent-hover',
        secondary: 'border border-ink-50/40 text-ink-50 hover:border-ink-50',
        ghost: 'text-ink-50 hover:bg-ink-50/10',
        inverse: 'bg-ink-50 text-ink-950 hover:bg-bone',
      },
      size: {
        md: 'px-5 py-2.5 text-sm',
        lg: 'px-7 py-3.5 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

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
  return (
    <button type="button" className={classes} {...props}>
      <RollingLabel>{children}</RollingLabel>
      {icon}
    </button>
  );
}

export { RollingLabel };
