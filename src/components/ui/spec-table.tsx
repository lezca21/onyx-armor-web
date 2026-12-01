import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SpecRow {
  label: string;
  value: ReactNode;
}

/**
 * Two-column specification table. Units go in the label ("Weight (lb)"). Wide content scrolls
 * inside its own container on mobile instead of breaking the page.
 */
export function SpecTable({
  caption,
  rows,
  className,
}: {
  caption: string;
  rows: SpecRow[];
  className?: string;
}) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full min-w-[20rem] border-collapse text-left text-sm sm:text-base">
        <caption className="eyebrow text-ink-300 pb-3 text-left">{caption}</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-ink-700 border-t">
              <th scope="row" className="text-ink-300 w-2/5 py-3 pr-4 align-top font-medium">
                {row.label}
              </th>
              <td className="py-3 align-top">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
