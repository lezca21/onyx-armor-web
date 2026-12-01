import Image from 'next/image';
import { Children, type ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/layout';
import { image } from '@/content/images';
import { cn } from '@/lib/cn';
import { ManifestoReveal } from './manifesto-reveal';

/** A small photo set inside the sentence, like Vonder's inline icons. Decorative. */
function InlinePhoto({ id, shape = 'pill' }: { id: string; shape?: 'pill' | 'circle' }) {
  const photo = image(id);
  return (
    <span
      data-word
      className={cn(
        'bg-ink-800 relative mx-[0.08em] inline-block h-[0.8em] overflow-hidden rounded-full align-[-0.05em]',
        shape === 'pill' ? 'w-[1.6em]' : 'bg-ink-50 w-[0.8em]',
      )}
    >
      <Image
        src={photo.src}
        alt=""
        fill
        sizes="200px"
        className={shape === 'pill' ? 'object-cover' : 'object-contain p-[0.04em]'}
      />
    </span>
  );
}

/** Wraps every word of the translated sentence so it can be revealed on its own. */
function words(nodes: ReactNode): ReactNode[] {
  return Children.toArray(nodes).flatMap((node, i): ReactNode[] =>
    typeof node === 'string'
      ? node
          .split(/(\s+)/)
          .filter(Boolean)
          .map((part, j) =>
            /^\s+$/.test(part) ? (
              ' '
            ) : (
              <span key={`${i}-${j}`} data-word>
                {part}
              </span>
            ),
          )
      : [node],
  );
}

/**
 * 01 · Manifesto (Vonder): one large sentence about who Onyx is, revealed word by word on
 * scroll, with photos of the factory, the NIJ seal and a fitting set inside the text.
 */
export async function Manifesto() {
  const t = await getTranslations('Manifesto');
  const sentence = t.rich('text', {
    factory: () => <InlinePhoto key="factory" id="factory/05" />,
    nij: () => <InlinePhoto key="nij" id="certifications/nij" shape="circle" />,
    fit: () => <InlinePhoto key="fit" id="editorial/model-08" />,
  });

  return (
    <section
      id="manifesto"
      aria-labelledby="manifesto-title"
      className="deferred-section bg-ink-950 text-ink-50 scroll-mt-16 py-24 sm:py-40"
    >
      <Container>
        <h2 id="manifesto-title" className="eyebrow text-ink-300 mb-10 font-mono">
          {t('index')}
        </h2>
        <ManifestoReveal>
          <p className="display max-w-[22ch] text-[2.6rem] leading-[0.98] sm:text-6xl lg:max-w-[24ch] lg:text-[5.6rem]">
            {words(sentence)}
          </p>
        </ManifestoReveal>
      </Container>
    </section>
  );
}
