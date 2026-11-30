#!/usr/bin/env node
// Idempotent GitHub bootstrap: creates labels, milestones and one issue per task
// from docs/roadmap.json. Safe to re-run: existing items are matched by name/title.
// Usage: node scripts/github/bootstrap.mjs <owner/repo>
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const repo = process.argv[2];
if (!repo || !repo.includes('/')) {
  console.error('Usage: node scripts/github/bootstrap.mjs <owner/repo>');
  process.exit(1);
}

const roadmap = JSON.parse(
  readFileSync(new URL('../../docs/roadmap.json', import.meta.url), 'utf8'),
);

/** Calls `gh api` and returns parsed JSON. Body fields are sent as a JSON payload on stdin. */
function gh(path, { method = 'GET', body } = {}) {
  const args = ['api', path, '--method', method, '-H', 'Accept: application/vnd.github+json'];
  if (body) args.push('--input', '-');
  const out = execFileSync('gh', args, {
    input: body ? JSON.stringify(body) : undefined,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  return out.trim() ? JSON.parse(out) : null;
}

/** Fetches every page of a list endpoint. */
function ghAll(path) {
  const sep = path.includes('?') ? '&' : '?';
  const items = [];
  for (let page = 1; ; page += 1) {
    const batch = gh(`${path}${sep}per_page=100&page=${page}`);
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

// 1. Labels
const existingLabels = new Set(ghAll(`repos/${repo}/labels`).map((l) => l.name));
for (const label of roadmap.labels) {
  if (existingLabels.has(label.name)) continue;
  gh(`repos/${repo}/labels`, { method: 'POST', body: label });
  console.log(`label  + ${label.name}`);
}

// 2. Milestones and 3. issues
const milestones = new Map(
  ghAll(`repos/${repo}/milestones?state=all`).map((m) => [m.title, m.number]),
);
const issueTitles = new Set(
  ghAll(`repos/${repo}/issues?state=all`)
    .filter((i) => !i.pull_request)
    .map((i) => i.title),
);

for (const ms of roadmap.milestones) {
  let number = milestones.get(ms.title);
  if (!number) {
    number = gh(`repos/${repo}/milestones`, {
      method: 'POST',
      body: { title: ms.title, description: ms.description },
    }).number;
    console.log(`milestone + ${ms.title}`);
  }
  for (const task of ms.tasks) {
    const title = `${task.key} · ${task.title}`;
    if (issueTitles.has(title)) continue;
    const labels = ['task'];
    if (
      /\b(ui|page|hero|header|footer|gallery|form|block|filters?|sheet|layout|tiles?|catalog)\b/i.test(
        task.title,
      )
    ) {
      labels.push('ui');
    }
    gh(`repos/${repo}/issues`, {
      method: 'POST',
      body: { title, body: `${task.body}\n\nMilestone: ${ms.title}`, milestone: number, labels },
    });
    console.log(`issue  + ${title}`);
  }
}
console.log('Bootstrap complete.');
