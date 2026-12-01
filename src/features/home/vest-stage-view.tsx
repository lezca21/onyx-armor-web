'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface StageFrame {
  src: string;
  alt: string;
}

export interface StageStep {
  id: string;
  label: string;
  title: string;
  body: ReactNode;
  /** Index into `frames` shown while this step is in view. */
  frame: number;
}

/**
 * OTTO-style split stage: the vest stays fixed on one side (CSS sticky, no scroll hijacking)
 * while the steps scroll past on the other; the photo follows the step in the middle of the
 * viewport. The color step adds swatches that switch the photo. Photos cross-fade with CSS
 * opacity (instant under reduced motion).
 */
export function VestStageView({
  frames,
  steps,
  swatches,
  swatchStep,
  swatchLabel,
  footer,
}: {
  frames: StageFrame[];
  steps: StageStep[];
  /** Frame indexes offered as color swatches inside the step `swatchStep`. */
  swatches: number[];
  swatchStep: string;
  swatchLabel: string;
  footer?: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>('[data-step]');
    if (!items) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const next = Number((entry.target as HTMLElement).dataset.step);
            setActive((current) => {
              // Keep a picked color while the same step stays in view.
              if (current !== next) setPicked(null);
              return next;
            });
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const shown = picked ?? steps[active]?.frame ?? 0;

  return (
    <div className="grid lg:grid-cols-2">
      <div className="bg-bone sticky top-16 z-10 h-[42svh] lg:top-0 lg:h-svh">
        <div className="relative mx-auto h-full max-w-[720px]">
          {frames.map((frame, i) => (
            <Image
              key={frame.src}
              src={frame.src}
              alt={i === shown ? frame.alt : ''}
              aria-hidden={i === shown ? undefined : true}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={cn(
                'object-contain p-6 mix-blend-multiply transition-[opacity,scale] duration-700 ease-(--ease-out-quart) motion-reduce:transition-none lg:p-20',
                i === shown ? 'scale-100 opacity-100' : 'scale-[0.96] opacity-0',
              )}
            />
          ))}
          <p
            aria-hidden="true"
            className="display text-ink-950/10 pointer-events-none absolute top-3 left-5 text-[4.5rem] leading-none tabular-nums lg:top-24 lg:left-12 lg:text-[9rem]"
          >
            {String(active + 1).padStart(2, '0')}
          </p>
        </div>
      </div>
      <ol ref={listRef} className="relative">
        {steps.map((s, i) => (
          <li
            key={s.id}
            data-step={i}
            className={cn(
              'flex min-h-[70svh] flex-col justify-center gap-5 border-t px-5 py-16 transition-colors duration-500 sm:px-8 lg:min-h-svh lg:px-16',
              i === active ? 'border-ink-950' : 'border-ink-950/15',
            )}
          >
            <p className="eyebrow text-ink-600 font-mono">{s.label}</p>
            <h3 className="display text-4xl sm:text-6xl">{s.title}</h3>
            <div className="text-ink-800 max-w-md text-lg">{s.body}</div>
            {s.id === swatchStep ? (
              <ul className="flex flex-wrap gap-3">
                {swatches.map((frameIndex) => {
                  const frame = frames[frameIndex];
                  if (!frame) return null;
                  const selected = shown === frameIndex;
                  return (
                    <li key={frameIndex}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        aria-label={`${swatchLabel}: ${frame.alt}`}
                        onClick={() => setPicked(frameIndex)}
                        className={cn(
                          'bg-ink-50 relative block size-16 overflow-hidden rounded-full border-2 transition-colors',
                          selected ? 'border-ink-950' : 'hover:border-ink-600 border-transparent',
                        )}
                      >
                        <Image
                          src={frame.src}
                          alt=""
                          fill
                          sizes="64px"
                          className="scale-150 object-cover mix-blend-multiply"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {i === steps.length - 1 ? footer : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
