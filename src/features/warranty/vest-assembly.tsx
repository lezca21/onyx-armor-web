'use client';

import { useRef, useState } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { useMotionPreference } from '@/lib/motion/motion-provider';
import { shouldAnimate } from '@/lib/motion/should-animate';
import { cn } from '@/lib/cn';
import { VEST_PARTS, activePart } from '@/features/vest3d/parts';
import { VestStage3D } from '@/features/vest3d/vest-stage-3d';
import type { VestScene } from '@/features/vest3d/webgl/vest-scene';

export interface AssemblyLabel {
  title: string;
  /** Real product facts (Patrol datasheet, verified NIJ panels). */
  details: string[];
}

/**
 * The vest that builds itself as you scroll (F15, warranty page). A tall section pins a full-screen
 * stage; ScrollTrigger progress drives the 3D assembly (scrubbed, so scrolling back takes it apart)
 * and highlights the label of the part arriving. Under reduced motion, or without WebGL, the vest
 * is shown assembled (still) and every label is listed: same content, no motion.
 */
export function VestAssembly({
  labels,
  poster,
  note,
  heading,
}: {
  labels: AssemblyLabel[];
  poster: { src: string; alt: string };
  note: string;
  heading: { eyebrow: string; title: string; hint: string };
}) {
  const root = useRef<HTMLElement>(null);
  const scene = useRef<VestScene | null>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const preference = useMotionPreference();
  // Render-safe flag (the context); the effect also checks the live preference.
  const animated = preference !== 'reduce';

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !animated || !shouldAnimate(preference)) return;
      const trigger = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            progress.current = self.progress;
            // Fully built a little before the end, so the last label has time on screen.
            const built = Math.min(self.progress / 0.85, 1);
            scene.current?.setAssembly(built);
            // From the back (where the build starts) round to the three-quarter front view.
            scene.current?.setTurn(-2.6 * (1 - built));
            const next = activePart(built, VEST_PARTS.length);
            setActive((prev) => (prev === next ? prev : next));
          },
        },
      });
      return () => {
        trigger.scrollTrigger?.kill();
        trigger.kill();
      };
    },
    { scope: root, dependencies: [animated, preference], revertOnUpdate: true },
  );

  const onScene = (s: VestScene | null) => {
    scene.current = s;
    if (s) {
      const built = Math.min(progress.current / 0.85, 1);
      s.setAssembly(animated ? built : 1);
    }
  };

  return (
    <section
      ref={root}
      aria-labelledby="assembly-title"
      className={cn('relative', animated ? 'h-[520svh]' : '')}
    >
      <div
        className={cn(
          'bg-ink-950 relative isolate overflow-hidden',
          animated ? 'sticky top-0 h-svh' : 'py-24',
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 [background-image:linear-gradient(rgba(164,176,190,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(164,176,190,0.07)_1px,transparent_1px)] [mask-image:radial-gradient(60%_60%_at_60%_50%,black,transparent)] [background-size:56px_56px]"
        />
        <div className="mx-auto grid h-full max-w-[1600px] grid-rows-[auto_1fr] gap-6 px-5 pt-20 pb-6 sm:px-8 lg:grid-cols-12 lg:grid-rows-1 lg:px-12 lg:pt-28 lg:pb-10">
          <div className="flex flex-col gap-5 lg:col-span-4">
            <div className="space-y-3">
              <p className="eyebrow text-ink-300">{heading.eyebrow}</p>
              <h2 id="assembly-title" className="display text-5xl sm:text-6xl">
                {heading.title}
              </h2>
              {animated ? <p className="text-ink-300 text-sm">{heading.hint}</p> : null}
            </div>
            <ol className={cn('space-y-1', animated ? 'max-lg:hidden' : '')}>
              {labels.map((label, i) => {
                const on = !animated || i === active;
                return (
                  <li
                    key={label.title}
                    aria-current={animated && i === active ? 'step' : undefined}
                    className={cn(
                      'border-l-2 py-2 pl-4 transition-colors duration-300',
                      on ? 'border-impact' : 'border-ink-700',
                    )}
                  >
                    <p
                      className={cn(
                        'flex items-baseline gap-3 font-medium transition-colors duration-300',
                        on ? 'text-ink-50' : 'text-ink-300',
                      )}
                    >
                      <span className="font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
                      {label.title}
                    </p>
                    <div
                      className={cn(
                        'grid transition-[grid-template-rows] duration-500',
                        on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                      )}
                    >
                      <ul className="text-ink-200 overflow-hidden text-sm">
                        {label.details.map((d) => (
                          <li key={d} className="pt-1">
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="relative min-h-[18rem] lg:col-span-8">
            <VestStage3D
              mode="assembly"
              poster={poster}
              onScene={onScene}
              className={cn('absolute inset-0', animated ? 'max-lg:bottom-32' : '')}
            />
            {/* Phones: the current part's label over the stage. */}
            {animated ? (
              <div
                aria-live="polite"
                className="bg-ink-950/90 border-ink-700 absolute inset-x-0 bottom-0 rounded-sm border p-4 backdrop-blur lg:hidden"
              >
                <p className="flex items-baseline gap-3 font-medium">
                  <span className="text-accent-text font-mono text-xs">
                    {String(active + 1).padStart(2, '0')}
                  </span>
                  {labels[active]?.title}
                </p>
                <p className="text-ink-200 mt-1 text-sm">{labels[active]?.details.join(' · ')}</p>
              </div>
            ) : null}
            <p className="text-ink-300 absolute top-0 right-0 text-xs">{note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
