/**
 * Snapshot of the legacy onyxarmor.com content (WordPress + WooCommerce REST API).
 *
 * Writes a dated JSON file to content/legacy/ with the products, media library and pages,
 * trimmed to the fields this project uses. The snapshot is the citable source for catalog
 * content (every product cites the legacy URL it came from) and for the redirect map.
 *
 * Usage (Node 24 strips types natively): node scripts/import-legacy.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';

const ORIGIN = 'https://onyxarmor.com';
// The legacy host rejects non-browser clients (ModSecurity 406).
const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
  Accept: 'application/json',
};

/**
 * Reads every page of a WordPress collection endpoint. Uses the `X-WP-TotalPages` header:
 * a page can hold fewer than `per_page` items when private entries are filtered out.
 */
async function getAll<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  const sep = path.includes('?') ? '&' : '?';
  for (let page = 1, total = 1; page <= total; page += 1) {
    const res = await fetch(`${ORIGIN}${path}${sep}per_page=100&page=${page}`, {
      headers: HEADERS,
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path} (page ${page})`);
    total = Number(res.headers.get('x-wp-totalpages') ?? '1');
    items.push(...((await res.json()) as T[]));
  }
  return items;
}

interface WcProduct {
  id: number;
  slug: string;
  name: string;
  permalink: string;
  short_description: string;
  description: string;
  sku: string;
  categories: { slug: string; name: string }[];
  tags: { slug: string; name: string }[];
  images: { src: string; alt: string; name: string }[];
}

interface WpMedia {
  id: number;
  date: string;
  source_url: string;
  mime_type: string;
  alt_text: string;
  title: { rendered: string };
  media_details?: { width?: number; height?: number; filesize?: number };
}

interface WpPage {
  id: number;
  slug: string;
  link: string;
  modified: string;
  title: { rendered: string };
}

interface WpTerm {
  id: number;
  slug: string;
  name: string;
  parent: number;
  count: number;
}

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#8217;/g, '’')
    .replace(/&#8211;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

async function main() {
  const retrievedAt = new Date().toISOString().slice(0, 10);
  const [products, media, pages, categories] = await Promise.all([
    getAll<WcProduct>('/wp-json/wc/store/v1/products'),
    getAll<WpMedia>('/wp-json/wp/v2/media'),
    getAll<WpPage>('/wp-json/wp/v2/pages'),
    getAll<WpTerm>('/wp-json/wp/v2/product_cat'),
  ]);

  const snapshot = {
    origin: ORIGIN,
    retrievedAt,
    products: products.map((p) => ({
      slug: p.slug,
      name: p.name,
      url: p.permalink,
      sku: p.sku || undefined,
      shortDescription: stripHtml(p.short_description),
      description: stripHtml(p.description),
      categories: p.categories.map((c) => c.slug),
      tags: p.tags.map((t) => t.slug),
      images: p.images.map((i) => ({ src: i.src, alt: i.alt || undefined })),
    })),
    categories: categories.map((c) => ({
      slug: c.slug,
      name: stripHtml(c.name),
      parent: categories.find((p) => p.id === c.parent)?.slug,
      count: c.count,
    })),
    pages: pages.map((p) => ({ slug: p.slug, url: p.link, title: stripHtml(p.title.rendered) })),
    media: media.map((m) => ({
      url: m.source_url,
      mime: m.mime_type,
      width: m.media_details?.width,
      height: m.media_details?.height,
      bytes: m.media_details?.filesize,
      alt: m.alt_text || undefined,
      uploaded: m.date.slice(0, 10),
    })),
  };

  await mkdir('content/legacy', { recursive: true });
  const file = `content/legacy/onyxarmor-${retrievedAt}.json`;
  await writeFile(file, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(
    `${file}: ${snapshot.products.length} products, ${snapshot.media.length} media, ` +
      `${snapshot.pages.length} pages, ${snapshot.categories.length} categories`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
