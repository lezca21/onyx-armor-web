/**
 * Imports the graphic assets and documents listed in content/assets.json from the legacy site.
 *
 *  1. Downloads each source once into assets-source/ (git-ignored; archived as a release asset).
 *  2. Records checksum, size and dimensions in content/assets.lock.json (committed).
 *  3. Images: generates `public/images/<id>-<width>.webp` for every width the image loader uses
 *     (never upscaled). Every image must have alt text before it is published.
 *  4. Files (SVG, PDF, video): copied as-is to `public/<id>`.
 *
 * Usage: node scripts/import-assets.ts [--contact-sheets <dir>] [--skip-alt-check]
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

// Keep in sync with src/lib/image-loader.ts (IMAGE_WIDTHS).
const IMAGE_WIDTHS = [384, 640, 828, 1200, 1920, 2560];
const SOURCE_DIR = 'assets-source';
const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
};

interface ImageEntry {
  id: string;
  src: string;
  alt?: string;
  /** Purely decorative (empty alt on purpose, e.g. textures). */
  decorative?: boolean;
  credit?: string;
}
interface FileEntry {
  id: string;
  src: string;
}
interface Manifest {
  origin: string;
  images: ImageEntry[];
  files: FileEntry[];
}

const args = process.argv.slice(2);
const sheetDir = args.includes('--contact-sheets')
  ? args[args.indexOf('--contact-sheets') + 1]
  : undefined;
const skipAltCheck = args.includes('--skip-alt-check');

async function download(origin: string, src: string): Promise<string> {
  const local = join(SOURCE_DIR, src);
  if (existsSync(local)) return local;
  const res = await fetch(origin + src.split('/').map(encodeURIComponent).join('/'), {
    headers: HEADERS,
  });
  if (!res.ok) throw new Error(`${res.status} downloading ${src}`);
  await mkdir(dirname(local), { recursive: true });
  await writeFile(local, Buffer.from(await res.arrayBuffer()));
  return local;
}

const sha256 = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');

async function processImage(origin: string, entry: ImageEntry) {
  const local = await download(origin, entry.src);
  const buffer = await readFile(local);
  const meta = await sharp(buffer).metadata();
  const outBase = join('public', 'images', entry.id);
  await mkdir(dirname(outBase), { recursive: true });
  for (const width of IMAGE_WIDTHS) {
    await sharp(buffer)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(`${outBase}-${width}.webp`);
  }
  return {
    id: entry.id,
    src: origin + entry.src,
    sha256: sha256(buffer),
    bytes: buffer.length,
    width: meta.width,
    height: meta.height,
    local,
  };
}

async function processFile(origin: string, entry: FileEntry) {
  const local = await download(origin, entry.src);
  const buffer = await readFile(local);
  const target = join('public', entry.id);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(local, target);
  return { id: entry.id, src: origin + entry.src, sha256: sha256(buffer), bytes: buffer.length };
}

/** Numbered thumbnails on a grid, to review images and write alt text. */
async function contactSheets(images: { id: string; local: string }[], dir: string) {
  await mkdir(dir, { recursive: true });
  const cell = 260;
  const cols = 4;
  const perSheet = 12;
  for (let start = 0; start < images.length; start += perSheet) {
    const batch = images.slice(start, start + perSheet);
    const rows = Math.ceil(batch.length / cols);
    const tiles = await Promise.all(
      batch.map(async (img, i) => {
        const thumb = await sharp(img.local)
          .resize(cell, cell - 30, { fit: 'contain', background: '#222' })
          .toBuffer();
        const label = Buffer.from(
          `<svg width="${cell}" height="30"><rect width="100%" height="100%" fill="#000"/>` +
            `<text x="6" y="20" font-size="14" fill="#fff" font-family="Arial">${start + i}: ${img.id}</text></svg>`,
        );
        const x = (i % cols) * cell;
        const y = Math.floor(i / cols) * cell;
        return [
          { input: thumb, left: x, top: y },
          { input: label, left: x, top: y + cell - 30 },
        ];
      }),
    );
    await sharp({
      create: { width: cols * cell, height: rows * cell, channels: 3, background: '#111' },
    })
      .composite(tiles.flat())
      .jpeg({ quality: 80 })
      .toFile(join(dir, `sheet-${start / perSheet + 1}.jpg`));
  }
}

async function main() {
  const manifest = JSON.parse(await readFile('content/assets.json', 'utf8')) as Manifest;
  const missingAlt = manifest.images
    .filter((img) => !img.decorative && !img.alt?.trim())
    .map((img) => img.id);
  if (missingAlt.length && !skipAltCheck && !sheetDir) {
    throw new Error(`Alt text missing for: ${missingAlt.join(', ')}`);
  }

  const images = [];
  for (const entry of manifest.images) images.push(await processImage(manifest.origin, entry));
  const files = [];
  for (const entry of manifest.files) files.push(await processFile(manifest.origin, entry));

  if (sheetDir) await contactSheets(images, sheetDir);

  const lock = {
    retrievedAt: new Date().toISOString().slice(0, 10),
    images: images.map(({ id, src, sha256, bytes, width, height }) => ({
      id,
      src,
      sha256,
      bytes,
      width,
      height,
    })),
    files,
  };
  await writeFile('content/assets.lock.json', `${JSON.stringify(lock, null, 2)}\n`);
  console.log(`${images.length} images, ${files.length} files imported.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
