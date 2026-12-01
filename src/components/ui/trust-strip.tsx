import Image from 'next/image';
import type { ImageRef } from '@/domain/product';
import { cn } from '@/lib/cn';

export interface TrustItem {
  id: string;
  name: string;
  detail: string;
  image: ImageRef;
  /** Evidence link (certificate, CPL listing). Items without evidence render without a link. */
  href?: string;
}

/** Certification seals with their evidence. Each seal is a link when proof is available. */
export function TrustStrip({ items, className }: { items: TrustItem[]; className?: string }) {
  return (
    <ul
      className={cn('grid grid-cols-2 gap-6 sm:grid-cols-4', className)}
      aria-label="Certifications"
    >
      {items.map((item) => {
        const body = (
          <>
            <Image
              src={item.image.src}
              alt=""
              width={item.image.width}
              height={item.image.height}
              sizes="96px"
              className="h-16 w-auto object-contain"
            />
            <span className="mt-3 block font-semibold">{item.name}</span>
            <span className="text-ink-300 block text-sm">{item.detail}</span>
          </>
        );
        return (
          <li key={item.id} className="flex flex-col items-start">
            {item.href ? (
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="group block"
                aria-label={`${item.name}: ${item.detail} (opens in a new tab)`}
              >
                {body}
              </a>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
}
