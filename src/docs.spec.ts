import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as ts from 'typescript';
import * as library from './index';
import * as exceptions from './exceptions';

// Checks the hand-written pages of the documentation site (docs/, mkdocs.yml)
// against the code. The generated pages come from the validators themselves,
// see tools/docs/generate.mjs.
//
// Every ```ts fence is type checked and run. In a fence, `expression; // =>
// value` states what the expression gives, and the test compares the two. The
// fences of one page share nothing: each is a complete module.

const root = join(__dirname, '..');
const docs = join(root, 'docs');
const config = readFileSync(join(root, 'mkdocs.yml'), 'utf8');

// Written by tools/docs/generate.mjs, so absent from a fresh checkout.
const generated = [
  'reference/countries/',
  'reference/numbers.md',
  'reference/vat-numbers.md',
  'reference/passports.md',
  'reference/differences.md',
];
const isGenerated = (page: string) => generated.some(g => page.startsWith(g));

const pages = readdirSync(docs, { recursive: true, encoding: 'utf8' })
  .map(p => p.replace(/\\/g, '/'))
  .filter(p => p.endsWith('.md') && !isGenerated(p));
const read = (page: string) => readFileSync(join(docs, page), 'utf8');

const snippets = [...pages, 'llms.txt', '../README.md'].flatMap(page =>
  [...read(page).matchAll(/^( *)```ts\b[^\n]*\n([\s\S]*?)^\1```$/gm)].map(
    ({ index, 1: indent, 2: body }) => ({
      name: `${relative(root, join(docs, page))}:${
        read(page).slice(0, index).split('\n').length
      }`,
      text: body.replace(new RegExp(`^${indent}`, 'gm'), ''),
    }),
  ),
);

/** The library module a snippet's import specifier names. */
function modulePath(specifier: string): string {
  if (specifier === 'stdnum') return join(__dirname, 'index.ts');
  const path = join(__dirname, specifier.replace(/^stdnum\//, ''));

  return existsSync(`${path}.ts`) ? `${path}.ts` : join(path, 'index.ts');
}

/** Turns `expression; // => value` into a call that compares the two. */
function withChecks(text: string): { code: string; count: number } {
  const source = ts.createSourceFile(
    'snippet.ts',
    text,
    ts.ScriptTarget.ES2022,
    true,
  );
  const edits: { start: number; end: number; code: string }[] = [];
  const visit = (node: ts.Node): void => {
    const [, expected] =
      /^[ \t]*\/\/ => (.+)/.exec(text.slice(node.end).split('\n')[0]) ?? [];
    if (ts.isExpressionStatement(node) && expected) {
      const start = node.getStart();
      const code = `__expect(${edits.length}, ${node.expression.getText()}, (${expected}));`;
      edits.push({ start, end: node.end, code });
    } else {
      ts.forEachChild(node, visit);
    }
  };
  visit(source);

  return {
    code: edits.reduceRight(
      (acc, e) => acc.slice(0, e.start) + e.code + acc.slice(e.end),
      text,
    ),
    count: edits.length,
  };
}

describe('documentation site', () => {
  const nav = [...config.matchAll(/^ {4,}- (?:.*: )?(\S+\.md)$/gm)].map(
    m => m[1],
  );

  it('has every page in nav, once', () => {
    expect(nav.filter(p => !isGenerated(p)).sort()).toEqual([...pages].sort());
  });

  it('has a different description for search engines on every page', () => {
    const descriptions = pages.map(
      page =>
        /^---\n[\s\S]*?^description: "(.+)"$/m.exec(read(page))?.[1] ?? '',
    );

    pages.forEach((page, i) => {
      expect(descriptions[i].length, page).toBeGreaterThanOrEqual(50);
      expect(descriptions[i].length, page).toBeLessThanOrEqual(160);
    });
    expect(new Set(descriptions).size).toBe(pages.length);
  });

  it('has a different title for search engines on every page', () => {
    const titles = pages.map(
      page => /^---\n[\s\S]*?^title: "(.+)"$/m.exec(read(page))?.[1] ?? '',
    );

    pages.forEach((page, i) => {
      expect(titles[i].length, page).toBeGreaterThanOrEqual(20);
      // The theme adds " - stdnum".
      expect(titles[i].length, page).toBeLessThanOrEqual(65);
    });
    expect(new Set(titles).size).toBe(pages.length);
  });

  it('points search engines to the sitemap', () => {
    const [, site] = /^site_url: (\S+)$/m.exec(config) ?? [];

    expect(read('robots.txt')).toContain(`Sitemap: ${site}sitemap.xml`);
  });

  it.each(Object.keys(library))('documents the %s export', name => {
    // Country codes are on the country pages.
    if (/^[A-Z]{2}$/.test(name)) return;
    expect(read('reference/api.md')).toMatch(
      new RegExp(`^### \`${name}(\\(\\))?\``, 'm'),
    );
  });

  it.each(Object.keys(exceptions))('documents the %s error', name => {
    expect(read('reference/errors.md')).toMatch(
      new RegExp(`^## \`${name}\``, 'm'),
    );
  });

  it.each(['name', 'localName', 'examples', 'formats', 'compact', 'format'])(
    'documents the %s member of a validator',
    name => {
      expect(read('reference/api.md')).toContain(`| \`${name}`);
    },
  );
});

describe('validator history', () => {
  // The validators that a country's index.ts exports, as "br/cpf".
  const validators = readdirSync(__dirname, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name !== 'util')
    .flatMap(({ name: country }) =>
      [
        ...readFileSync(join(__dirname, country, 'index.ts'), 'utf8').matchAll(
          /export \* as \w+ from '\.\/(\w+)'/g,
        ),
      ].map(m => `${country}/${m[1]}`),
    );
  const line =
    /^(\d{4}-\d{2}-\d{2})(?:, [^(:]+?)?(?: \((?:#\d+|[0-9a-f]{7,40})\))?: \S.*$/;

  it('finds the validators', () => {
    expect(validators.length).toBeGreaterThan(400);
  });

  // The page of each number shows the "History:" section of its doc comment.
  it('has a History section in every validator, newest change first', () => {
    const problems = validators.flatMap(name => {
      const text = readFileSync(join(__dirname, `${name}.ts`), 'utf8');
      const [comment = ''] = /^\s*\/\*\*[\s\S]*?\*\//.exec(text) ?? [];
      const [, section] =
        /^ \* History:\n \*\n((?: \* (?:- | {2}).*\n)+)/m.exec(comment) ?? [];
      if (!section) return [`${name}: no History section with a line`];
      const items = section
        .replace(/\n \* {3}/g, ' ')
        .split('\n')
        .filter(Boolean)
        .map(item => item.replace(/^ \* - /, ''));
      const dates = items.map(item => line.exec(item)?.[1] ?? '');

      return [
        ...items
          .filter((_, i) => !dates[i])
          .map(item => `${name}: not "- 2026-12-30 (#349): Text.": ${item}`),
        ...(dates.join() === [...dates].sort().reverse().join()
          ? []
          : [`${name}: the newest change is not first`]),
      ];
    });

    expect(problems).toEqual([]);
  });
});

describe('documentation snippets', () => {
  it('finds the snippets', () => {
    expect(snippets.length).toBeGreaterThan(10);
  });

  it('type check', () => {
    const files = new Map(
      snippets.map(({ text }, i) => [
        join(__dirname, `__snippet${i}.ts`),
        text,
      ]),
    );
    const options: ts.CompilerOptions = {
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      moduleDetection: ts.ModuleDetectionKind.Force,
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      types: [],
    };
    const host = ts.createCompilerHost(options);
    const { getSourceFile, fileExists } = host;
    host.fileExists = f => files.has(f) || fileExists(f);
    host.getSourceFile = (f, ...rest) => {
      const text = files.get(f);

      return text === undefined
        ? getSourceFile(f, ...rest)
        : ts.createSourceFile(f, text, ts.ScriptTarget.ES2022, true);
    };
    host.resolveModuleNameLiterals = (literals, containing) =>
      literals.map(({ text }) =>
        text.startsWith('stdnum')
          ? {
              resolvedModule: {
                resolvedFileName: modulePath(text),
                extension: ts.Extension.Ts,
              },
            }
          : ts.resolveModuleName(text, containing, options, host),
      );
    const program = ts.createProgram([...files.keys()], options, host);
    const names = [...files.keys()];
    const problems = names.flatMap((file, i) =>
      ts
        .getPreEmitDiagnostics(program, program.getSourceFile(file))
        .map(
          d =>
            `${snippets[i].name}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`,
        ),
    );
    expect(problems).toEqual([]);
  }, 60_000);

  it.each(snippets)('$name gives the stated values', async ({ text }) => {
    const modules = new Map<string, unknown>();
    for (const [, name] of text.matchAll(/from '(stdnum[^']*)'/g)) {
      modules.set(name, await import(modulePath(name)));
    }
    const { code, count } = withChecks(text);
    // Every stated value belongs to an expression statement...
    expect(count).toBe(text.split('// => ').length - 1);
    const { outputText } = ts.transpileModule(code, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    });
    const seen = new Set<number>();
    const run = new Function(
      'require',
      'exports',
      '__expect',
      'console',
      outputText,
    );
    run(
      (name: string) => modules.get(name),
      {},
      (id: number, actual: unknown, expected: unknown) => {
        seen.add(id);
        expect(actual).toEqual(expected);
      },
      { log: () => undefined },
    );
    // ... that was reached.
    expect(seen.size).toBe(count);
  });
});
