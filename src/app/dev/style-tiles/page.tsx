import Image from 'next/image';
import type { Metadata } from 'next';
import { Barlow, Barlow_Condensed, Instrument_Serif } from 'next/font/google';
import { image } from '@/content/images';
import { assertDevOnly } from '../dev-only';

export const metadata: Metadata = { title: 'Style tiles (dev only)' };

const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-body' });
const condensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--f-cond',
});
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--f-serif',
});

const ONYX_RED = '#CC2027';
const SWATCHES = ['#000000', '#15171D', '#233245', '#A68557', '#45612B', '#B6A996'];

interface Direction {
  id: string;
  name: string;
  intent: string;
  display: string;
  displayClass: string;
  eyebrowClass: string;
}

const DIRECTIONS: Direction[] = [
  {
    id: 'A',
    name: 'Editorial',
    intent: 'Vonder / Thebe Magugu: a refined serif for headlines, calm and premium.',
    display: 'var(--f-serif)',
    displayClass: 'font-normal tracking-tight',
    eyebrowClass: 'tracking-[0.3em] uppercase',
  },
  {
    id: 'B',
    name: 'Technical premium',
    intent: 'OTTO / brand: condensed uppercase headlines, precise and engineered.',
    display: 'var(--f-cond)',
    displayClass: 'font-semibold uppercase tracking-tight',
    eyebrowClass: 'tracking-[0.3em] uppercase',
  },
];

/** Two visual directions side by side, built with real Onyx assets, for client sign-off. */
export default function StyleTilesPage() {
  assertDevOnly();
  const hero = image('editorial/model-05');
  const product = image('products/apollo/01');
  const factory = image('factory/team-01');

  return (
    <main
      className={`${barlow.variable} ${condensed.variable} ${serif.variable} min-h-dvh bg-[#0b0b0c] p-6 text-[#f4f4f5] lg:p-10`}
      style={{ fontFamily: 'var(--f-body)' }}
    >
      <h1 className="mb-1 text-xl font-semibold">Style tiles — choose a direction</h1>
      <p className="mb-8 text-sm text-white/70">
        Same content, same Onyx red reserved for the quote action. Only typography and voice change.
      </p>

      <div className="grid gap-8 xl:grid-cols-2">
        {DIRECTIONS.map((d) => (
          <section
            key={d.id}
            aria-labelledby={`tile-${d.id}`}
            className="overflow-hidden rounded-2xl border border-white/10"
          >
            <header className="flex items-baseline justify-between border-b border-white/10 px-6 py-4">
              <h2 id={`tile-${d.id}`} className="text-lg font-semibold">
                {d.id} · {d.name}
              </h2>
              <p className="max-w-xs text-right text-xs text-white/70">{d.intent}</p>
            </header>

            {/* Hero */}
            <div className="relative grid min-h-[420px] grid-cols-5 bg-black">
              <div className="col-span-3 flex flex-col justify-end gap-4 p-6">
                <p className={`text-xs text-white/70 ${d.eyebrowClass}`}>
                  NIJ-certified · Built in Miami
                </p>
                <p
                  className={`text-5xl leading-[0.95] lg:text-6xl ${d.displayClass}`}
                  style={{ fontFamily: d.display }}
                >
                  Body armor, made to measure.
                </p>
                <p className="max-w-sm text-base text-white/80">
                  Carriers and panels certified to NIJ 0101.06, cut and sewn in our Miami factory
                  for the agencies that wear them.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="#"
                    className="rounded-full px-5 py-3 text-sm font-semibold text-white"
                    style={{ background: ONYX_RED }}
                  >
                    Request a quote
                  </a>
                  <a
                    href="#"
                    className="rounded-full border border-white/40 px-5 py-3 text-sm font-semibold"
                  >
                    Find your vest
                  </a>
                </div>
              </div>
              <div className="relative col-span-2">
                <Image
                  src={hero.src}
                  alt={hero.alt.en}
                  fill
                  sizes="25vw"
                  className="object-cover object-top"
                />
              </div>
            </div>

            {/* Components */}
            <div className="grid gap-6 bg-[#141416] p-6 sm:grid-cols-2">
              <article className="rounded-xl bg-[#f4f1ea] p-4 text-[#141416]">
                <Image
                  src={product.src}
                  alt={product.alt.en}
                  width={product.width}
                  height={product.height}
                  sizes="300px"
                  className="mx-auto h-40 w-auto object-contain"
                />
                <p className="mt-3 text-xs tracking-[0.2em] text-[#55585e] uppercase">
                  Concealable
                </p>
                <h3 className={`text-3xl ${d.displayClass}`} style={{ fontFamily: d.display }}>
                  Apollo
                </h3>
                <p className="mt-2 inline-block rounded-full border border-[#141416] px-3 py-1 text-xs font-semibold">
                  IIIA · NIJ 0101.06
                </p>
                <p className="mt-2 text-sm">Low-profile vest worn under the uniform.</p>
              </article>

              <div className="flex flex-col justify-between gap-6">
                <dl className="grid grid-cols-3 gap-3">
                  {[
                    ['0.89', 'lb/ft² panel'],
                    ['60', 'month warranty'],
                    ['60', 'day fit guarantee'],
                  ].map(([value, label]) => (
                    <div key={label}>
                      <dt className="sr-only">{label}</dt>
                      <dd
                        className={`text-4xl ${d.displayClass}`}
                        style={{ fontFamily: d.display }}
                      >
                        {value}
                      </dd>
                      <dd className="text-xs text-white/70">{label}</dd>
                    </div>
                  ))}
                </dl>
                <div>
                  <p className="mb-2 text-xs text-white/70">Carrier colors (shown in photos)</p>
                  <ul className="flex gap-2" aria-label="Carrier colors">
                    {SWATCHES.map((c) => (
                      <li
                        key={c}
                        className="h-8 w-8 rounded-full border border-white/30"
                        style={{ background: c }}
                      />
                    ))}
                  </ul>
                </div>
                <div className="relative h-32 overflow-hidden rounded-xl">
                  <Image
                    src={factory.src}
                    alt={factory.alt.en}
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                  <p
                    className={`absolute bottom-3 left-3 text-2xl text-white ${d.displayClass}`}
                    style={{ fontFamily: d.display }}
                  >
                    Made in Miami
                  </p>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
