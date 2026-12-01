import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Blocks wording the benchmark flagged on the legacy site and template leftovers.
 * Runs over every authored source of visible text (UI, content, messages).
 */
const ROOTS = ['src', 'messages', 'content'];
const SKIP_DIRS = new Set(['legacy', 'node_modules']);
const EXTENSIONS = /\.(tsx?|json|md|mdx)$/;

/** `only` limits a rule to some file types (e.g. JSX braces are code, not template leftovers). */
const BANNED: Array<{ pattern: RegExp; reason: string; only?: RegExp }> = [
  { pattern: /bullet-?proof/i, reason: 'Use the NIJ level and standard, never "bulletproof".' },
  {
    pattern: /placeholder\s+(text|product|image)|\bPlaceholder\b(?!=)/,
    reason: 'Template leftover.',
  },
  { pattern: /lorem ipsum/i, reason: 'Filler text.' },
  { pattern: /click here/i, reason: 'Links must say where they go.' },
  {
    pattern: /\{(title|vendor_count|name)\}/,
    reason: 'Unfilled template variable.',
    // ICU placeholders in messages/*.json are filled by next-intl at render time.
    only: /^(?!messages[\\/]).*\.(json|md|mdx)$/,
  },
];

function listFiles(dir: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return SKIP_DIRS.has(name) ? [] : listFiles(path);
    return EXTENSIONS.test(name) && !name.includes('.test.') ? [path] : [];
  });
}

describe('content hygiene', () => {
  const files = ROOTS.flatMap((root) => listFiles(root));

  it('scans at least the app sources', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  for (const { pattern, reason, only } of BANNED) {
    it(`contains no ${pattern}`, () => {
      const hits = files
        .filter((file) => !only || only.test(file))
        .filter((file) => pattern.test(readFileSync(file, 'utf8')));
      expect(hits.map((f) => `${relative('.', f)} — ${reason}`)).toEqual([]);
    });
  }
});
