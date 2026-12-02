/**
 * Snapshot of the About page text of onyxarmor.com (F15). The client may not change Onyx's
 * institutional content, so the About page renders these blocks as published, only re-laid out.
 *
 *   node scripts/import-about.mjs
 *
 * Writes content/legacy/about-us.json: the source URL, the retrieval date and the blocks in page
 * order (headings, paragraphs with bold/underlined emphasis kept as **…**, and the animated counters with their values).
 * Elementor repeats sections for desktop and mobile; repeated blocks are kept once.
 */
import { writeFile } from 'node:fs/promises';

const SOURCE = 'https://onyxarmor.com/about-us/';
const API = 'https://onyxarmor.com/wp-json/wp/v2/pages?slug=about-us&_fields=content,modified';
const UA = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36',
};

const decode = (s) =>
  s
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8216;|&lsquo;/g, '‘')
    .replace(/&#8220;|&ldquo;/g, '“')
    .replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&');

const clean = (html) =>
  decode(
    html
      // Bold and underline both mark emphasis on the legacy site; keep it as **…**.
      .replace(/<(strong|b|u)(\s[^>]*)?>\s*/gi, '**')
      .replace(/(\s*)<\/(strong|b|u)>/gi, '**$1')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/\*\*\s*\*\*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const [page] = await (await fetch(API, { headers: UA })).json();
const html = page.content.rendered;

// Headings, paragraphs and Elementor counters (title, then number), in document order.
const pattern =
  /<(h[1-6])[^>]*>([\s\S]*?)<\/\1>|<p[^>]*>([\s\S]*?)<\/p>|elementor-counter-title">([^<]*)<[\s\S]*?data-to-value="([\d.]+)"[\s\S]*?elementor-counter-number-suffix">([^<]*)</gi;
const blocks = [];
const seen = new Set();
for (const m of html.matchAll(pattern)) {
  const block = m[1]
    ? { type: 'heading', text: clean(m[2]) }
    : m[3] !== undefined
      ? { type: 'text', text: clean(m[3]) }
      : { type: 'counter', value: Number(m[5]), suffix: clean(m[6]), text: clean(m[4]) };
  const key = JSON.stringify(block);
  if (!block.text || seen.has(key)) continue;
  seen.add(key);
  blocks.push(block);
}

const out = {
  source: SOURCE,
  modified: page.modified,
  retrievedAt: new Date().toISOString().slice(0, 10),
  blocks,
};
await writeFile('content/legacy/about-us.json', JSON.stringify(out, null, 2) + '\n');
console.log(
  blocks
    .map(
      (b) =>
        `${b.type}${b.value !== undefined ? ` ${b.value}${b.suffix}` : ''}: ${b.text.split(' ').length}w`,
    )
    .join('\n'),
);
