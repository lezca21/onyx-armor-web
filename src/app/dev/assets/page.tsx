import Image from 'next/image';
import type { Metadata } from 'next';
import manifest from '../../../../content/assets.json';
import lock from '../../../../content/assets.lock.json';
import { image } from '@/content/images';
import { assertDevOnly } from '../dev-only';

export const metadata: Metadata = { title: 'Assets review (dev only)' };

/** Dev-only contact sheet of every imported image with its alt text, plus every document. */
export default function AssetsReviewPage() {
  assertDevOnly();
  const files = lock.files;

  return (
    <main className="mx-auto max-w-7xl p-8">
      <h1 className="mb-2 text-3xl font-semibold">Imported assets</h1>
      <p className="mb-8 opacity-70">
        {manifest.images.length} images and {files.length} files from the legacy site. Review that
        every alt text describes its image.
      </p>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {manifest.images.map((entry) => {
          const ref = image(entry.id);
          return (
            <li key={entry.id} className="rounded-lg bg-white/5 p-3">
              <Image
                src={ref.src}
                alt={ref.alt.en}
                width={ref.width}
                height={ref.height}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-square w-full rounded object-contain"
              />
              <p className="mt-2 font-mono text-xs opacity-70">
                {entry.id} · {ref.width}×{ref.height}
              </p>
              <p className="mt-1 text-sm">
                {ref.alt.en || <em className="opacity-70">Decorative (empty alt)</em>}
              </p>
              {'credit' in entry && entry.credit ? (
                <p className="mt-1 text-xs opacity-70">{entry.credit}</p>
              ) : null}
            </li>
          );
        })}
      </ul>

      <h2 className="mt-12 mb-4 text-2xl font-semibold">Documents and media</h2>
      <ul className="space-y-1">
        {files.map((file) => (
          <li key={file.id} className="font-mono text-sm">
            <a className="underline" href={`/${file.id}`}>
              {file.id}
            </a>{' '}
            <span className="opacity-70">({Math.round(file.bytes / 1024)} KB)</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
