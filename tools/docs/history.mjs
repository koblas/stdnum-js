// Writes tools/docs/history.json: for each commit that CHANGELOG.md names, the
// validator files it changed, such as "br/cpf".
//
// tools/docs/generate.mjs uses it to put a change on the page of each number it
// touched, even when the changelog line doesn't name the number ("add tax
// number validators for 10 countries"). A commit that is missing from the file
// is matched by the names in its changelog line only, so the site still builds
// when this has not been run.
//
// Run it before a release with `npm run docs:history`. It adds the commits that
// CHANGELOG.md names and the fixes and features in the local clone that are
// not released yet. It reads a commit from the clone, or with the `gh` CLI
// when the clone doesn't have it (a shallow clone). Commits already in the
// file are kept as they are.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const file = join(root, 'tools/docs/history.json');
const repository = 'koblas/stdnum-js';

const run = (command, args) =>
  execFileSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });

// The oldest commits of a shallow clone have no parent here, so git would list
// every file as changed.
let boundary = [];
try {
  const path = run('git', ['rev-parse', '--git-path', 'shallow']).trim();
  boundary = readFileSync(resolve(root, path), 'utf8').split('\n');
} catch {
  // A full clone.
}

/** The files a commit changed, or null when neither git nor gh can tell. */
function changed(sha) {
  try {
    if (boundary.includes(sha)) throw new Error('no parent in this clone');
    return run('git', ['show', '--name-only', '--format=', sha]).split('\n');
  } catch {
    // Not in this clone.
  }
  try {
    const files = [];
    for (let page = 1; ; page += 1) {
      const names = JSON.parse(
        run('gh', [
          'api',
          `repos/${repository}/commits/${sha}?per_page=100&page=${page}`,
          '--jq',
          '[.files[].filename]',
        ]),
      );
      files.push(...names);
      if (names.length < 100) return files;
    }
  } catch {
    return null;
  }
}

/** "src/br/cpf.ts" is the validator "br/cpf". Specs and index files are not. */
const validator = name =>
  /^src\/([a-z]+\/\w+)\.ts$/.exec(name)?.[1].replace(/\/index$/, '') ?? '';

let known = {};
try {
  known = JSON.parse(readFileSync(file, 'utf8'));
} catch {
  // First run.
}

const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const commits = [...changelog.matchAll(/\/commit\/([0-9a-f]{40})\)/g)].map(
  m => m[1],
);
// The fixes and features in this clone that the next release will list, so
// that their pages are right as soon as the changelog names them.
try {
  for (const line of run('git', ['log', '--format=%H %s']).split('\n')) {
    const [sha, ...subject] = line.split(' ');
    if (/^(fix|feat)(\([^)]*\))?!?:/.test(subject.join(' '))) commits.push(sha);
  }
} catch {
  // No git here.
}

let added = 0;
const missing = [];
for (const sha of new Set(commits)) {
  if (known[sha]) continue;
  const files = changed(sha);
  if (!files) {
    missing.push(sha);
    continue;
  }
  known[sha] = [
    ...new Set(files.map(validator).filter(v => v.includes('/'))),
  ].sort();
  added += 1;
}

const sorted = Object.fromEntries(
  Object.entries(known).sort(([a], [b]) => a.localeCompare(b)),
);
// Laid out the way prettier lays out JSON, so that the file passes its check.
const entry = ([sha, names]) => {
  const short = `  "${sha}": [${names.map(n => `"${n}"`).join(', ')}]`;
  return short.length < 80
    ? short
    : `  "${sha}": [\n${names.map(n => `    "${n}"`).join(',\n')}\n  ]`;
};
writeFileSync(file, `{\n${Object.entries(sorted).map(entry).join(',\n')}\n}\n`);
console.log(
  `${Object.keys(sorted).length} commits, ${added} new, ${missing.length} not found`,
);
if (missing.length) console.log(missing.join('\n'));
