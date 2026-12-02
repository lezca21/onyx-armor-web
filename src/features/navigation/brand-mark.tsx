import Image from 'next/image';
import { cn } from '@/lib/cn';

// Unoptimized images bypass the image loader, so the GitHub Pages base path is added here.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * Onyx emblem (official SVG) + wordmark set in the display face. Decorative inside a link.
 * `stacked` sets "ONYX" over a letter-spaced "ARMOR", like the official logo lockup.
 */
export function BrandMark({
  className,
  stacked = false,
}: {
  className?: string;
  stacked?: boolean;
}) {
  if (stacked) {
    return (
      <span className={cn('inline-flex items-center gap-3', className)}>
        <Image
          src={`${basePath}/brand/onyx-emblem.svg`}
          alt=""
          width={35}
          height={40}
          loading="eager"
          unoptimized
        />
        <span className="flex flex-col leading-none">
          <span className="display text-[1.7rem] tracking-[0.08em]">Onyx</span>{' '}
          <span className="font-display text-ink-200 mt-0.5 pl-[0.15em] text-[0.62rem] font-medium tracking-[0.62em] uppercase">
            Armor
          </span>
        </span>
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Image
        src={`${basePath}/brand/onyx-emblem.svg`}
        alt=""
        width={28}
        height={32}
        loading="eager"
        unoptimized
      />
      <span className="display text-2xl leading-none tracking-wide">Onyx Armor</span>
    </span>
  );
}
