import Image from 'next/image';
import { cn } from '@/lib/cn';

// Unoptimized images bypass the image loader, so the GitHub Pages base path is added here.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Onyx emblem (official SVG) + wordmark set in the display face. Decorative inside a link. */
export function BrandMark({ className }: { className?: string }) {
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
