import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// DIFFERENCES.md lists where this library differs from python-stdnum on
// purpose. These tests keep it in step with the validators.

const root = join(__dirname, '..');
const page = readFileSync(join(root, 'DIFFERENCES.md'), 'utf8');
const [, shared, byValidator] = page.split(
  /^## (?:Rules shared by several validators|By validator)$/m,
);

const entries = byValidator
  .split(/^### /m)
  .slice(1)
  .map(text => ({ name: /^`([^`]+)`: \S/.exec(text)?.[1] ?? '', text }));
const names = entries.map(e => e.name);
const sharedNames = [...shared.matchAll(/`([a-z]{2,}\/\w+)`/g)].map(m => m[1]);

// Validators whose doc comment points to DIFFERENCES.md
const linked = readdirSync(__dirname, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .flatMap(d =>
    readdirSync(join(__dirname, d.name))
      .filter(f => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
      .filter(f =>
        readFileSync(join(__dirname, d.name, f), 'utf8').includes(
          'DIFFERENCES.md',
        ),
      )
      .map(f => `${d.name}/${f.slice(0, -3)}`),
  );

describe('DIFFERENCES.md', () => {
  it('lists validators in order, once each', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(names).toEqual([...new Set(names)].sort());
  });

  it.each([...names, ...sharedNames])('%s is a validator', name => {
    expect(existsSync(join(__dirname, `${name}.ts`))).toBe(true);
  });

  it.each(entries)('$name has the required lines', ({ text }) => {
    for (const label of ['Here', 'python-stdnum', 'Why', 'Source']) {
      expect(text).toContain(`- **${label}:** `);
    }
  });

  it.each(linked)('%s links here and is listed', name => {
    expect([...names, ...sharedNames]).toContain(name);
  });
});
