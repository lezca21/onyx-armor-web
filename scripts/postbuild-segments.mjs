#!/usr/bin/env node
/**
 * Works around a Next.js 16 static-export mismatch: segment prefetch payloads are written as
 * `__next.<segment>/<file>.txt`, but the client requests `__next.<segment>.<file>.txt`.
 * GitHub Pages has no rewrites, so each nested payload is also copied to the flat name the
 * client asks for. Idempotent; runs after `next build`.
 */
import { copyFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'out';
let copied = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (!statSync(path).isDirectory()) continue;
    if (name.startsWith('__next.')) flatten(dir, name, path, name);
    else walk(path);
  }
}

/** Copies every file under a `__next.*` directory to `<parent>/<prefix>.<relative path with dots>`. */
function flatten(parent, prefix, dir, flatName) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const nextName = `${flatName}.${name}`;
    if (statSync(path).isDirectory()) {
      flatten(parent, prefix, path, nextName);
    } else {
      const target = join(parent, nextName);
      if (!existsSync(target)) {
        copyFileSync(path, target);
        copied += 1;
      }
    }
  }
}

if (existsSync(OUT)) {
  walk(OUT);
  console.log(`postbuild-segments: ${copied} segment payload(s) flattened`);
}
