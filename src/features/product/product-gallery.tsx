'use client';

import Image from 'next/image';
import { ViewTransition, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { Dialog } from '@/components/ui/disclosure';
import { cn } from '@/lib/cn';

export interface GalleryImage {
  src: string;
  alt: string;
  width: number;
}

/**
 * OTTO-style product stage: one large photo on a light ground with numbered thumbnails. On
 * desktop the page keeps it fixed on one side while the details scroll. Photos never upscale
 * past their real width (Onyx product photos are 500–1000 px), so they stay sharp.
 */
export function ProductGallery({
  images,
  transitionName,
  photoLabels,
  countLabels,
  zoomLabel,
}: {
  images: GalleryImage[];
  /** Shared-element name: the first photo morphs from the product card. */
  transitionName: string;
  /** Per image, already translated: "Show photo 2 of 5" and "2 / 5" (server → client props). */
  photoLabels: string[];
  countLabels: string[];
  /** "Zoom photo", for the button that opens the full-size view. */
  zoomLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];
  if (!current) return null;
  const total = images.length;

  const photo = (
    <div
      className="relative mx-auto aspect-square w-full"
      style={{ maxWidth: Math.max(current.width, 480) }}
    >
      <Image
        key={current.src}
        src={current.src}
        alt={current.alt}
        fill
        loading="eager"
        preload={index === 0}
        fetchPriority={index === 0 ? 'high' : undefined}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-contain mix-blend-multiply"
      />
    </div>
  );

  return (
    <div className="flex h-full flex-col gap-6">
      <div className="relative flex flex-1 items-center justify-center">
        {index === 0 ? (
          <ViewTransition name={transitionName} share="morph" default="none">
            {photo}
          </ViewTransition>
        ) : (
          photo
        )}
        <p
          aria-hidden="true"
          className="text-ink-600 absolute top-0 left-0 font-mono text-xs tracking-widest"
        >
          {countLabels[index]}
        </p>
        <Dialog
          title={current.alt}
          trigger={
            <button
              type="button"
              aria-label={zoomLabel}
              className="bg-ink-950 text-ink-50 absolute right-0 bottom-0 grid size-11 place-items-center rounded-full transition-transform hover:scale-105"
            >
              <ZoomIn aria-hidden="true" className="size-5" />
            </button>
          }
        >
          <div
            className="bg-bone relative mx-auto aspect-square w-full"
            style={{ maxWidth: current.width }}
          >
            <Image
              src={current.src}
              alt=""
              fill
              sizes="(min-width: 768px) 40rem, 92vw"
              className="object-contain mix-blend-multiply"
            />
          </div>
        </Dialog>
      </div>
      {total > 1 ? (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {images.map((image, i) => (
            <li key={image.src} className="shrink-0">
              <button
                type="button"
                aria-label={photoLabels[i]}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  'bg-ink-50 relative block size-16 overflow-hidden rounded-lg border-2 transition-colors sm:size-20',
                  i === index ? 'border-ink-950' : 'hover:border-ink-600 border-transparent',
                )}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-contain mix-blend-multiply"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
