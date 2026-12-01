import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface Crumb {
  label: string;
  /** Omit for the current page (last crumb). */
  href?: string;
}

/**
 * Breadcrumb trail ("Home > Patrol > Apollo"). Routing stays outside the design system: the
 * caller passes how to render a link.
 */
export function Breadcrumbs({
  items,
  label,
  renderLink,
  className,
}: {
  items: Crumb[];
  label: string;
  renderLink: (href: string, children: ReactNode) => ReactNode;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn('text-ink-300 text-sm', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="inline-flex items-center gap-1.5">
              {item.href && !last ? (
                renderLink(item.href, item.label)
              ) : (
                <span aria-current={last ? 'page' : undefined} className="text-ink-50">
                  {item.label}
                </span>
              )}
              {last ? null : <ChevronRight aria-hidden="true" className="size-3.5" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
