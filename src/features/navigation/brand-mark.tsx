import Image from 'next/image';
import { cn } from '@/lib/cn';

// Unoptimized images bypass the image loader, so the GitHub Pages base path is added here.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * Onyx lockup from the brand manual (p. 6): white emblem, "ONYX" in Bebas Neue over a widely
 * spaced "ARMOR". Decorative inside a link. `stacked` is the header/footer lockup; otherwise a
 * single line.
 */
export function BrandMark({
  className,
  stacked = false,
}: {
  className?: string;
  stacked?: boolean;
}) {
  const emblem = (
    <Image
      src={`${basePath}/brand/onyx-emblem-white.svg`}
      alt=""
      width={stacked ? 34 : 26}
      height={stacked ? 38 : 29}
      loading="eager"
      unoptimized
    />
  );
  if (stacked) {
    return (
      <span className={cn('inline-flex items-center gap-3', className)}>
        {emblem}
        <span className="flex flex-col items-center leading-none">
          <span className="display text-[1.95rem] tracking-[0.14em]">Onyx</span>{' '}
          <span className="text-ink-200 -mt-0.5 pl-[0.5em] text-[0.55rem] font-normal tracking-[0.62em] uppercase">
            Armor
          </span>
        </span>
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {emblem}
      <span className="display text-2xl leading-none tracking-[0.12em]">Onyx Armor</span>
    </span>
  );
}
