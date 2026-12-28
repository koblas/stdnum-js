// Writes the generated part of the documentation site:
//
//   docs/reference/countries/      the index, a section per country and a page
//                                  per number: br/index.md, br/cpf.md
//   docs/reference/numbers.md       every number in one table
//   docs/reference/vat-numbers.md   the countries validateVat() covers
//   docs/reference/passports.md     the countries validatePassport() covers
//   docs/reference/differences.md   DIFFERENCES.md, linked to the pages above
//   mkdocs.gen.yml                  mkdocs.yml with the country pages in nav
//
// None of these are committed. Everything on them comes from running the
// compiled validators, from their doc comments, or from DIFFERENCES.md, so to
// change a page change the source it comes from.
//
// Run it with `npm run docs:generate`, which compiles the library first.

import { createRequire } from 'node:module';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const lib = resolve(root, process.argv[2] ?? 'out/docs-lib');
const out = join(root, 'docs/reference');
const repo = 'https://github.com/koblas/stdnum-js/blob/main';

const require = createRequire(import.meta.url);
const library = require(join(lib, 'index.js'));

// ---------------------------------------------------------------------------
// Recording the check digit arithmetic
//
// The CommonJS build calls its helpers through the module's exports object, so
// replacing them there records each call a validator makes.

let calls = [];

const recorded = {
  checksum: [
    'weightedSum',
    'luhnChecksum',
    'luhnChecksumValidate',
    'luhnChecksumValue',
    'luhnChecksumDigit',
    'verhoeffValidate',
    'mod97base10Validate',
    'mod11mod10Validate',
  ],
  iso7064: ['iso7064mod10x11validate'],
  iban: ['mod97CheckDigits', 'checkIban'],
};

for (const [file, names] of Object.entries(recorded)) {
  const module = require(join(lib, 'util', `${file}.js`));
  for (const name of names) {
    const original = module[name];
    if (typeof original !== 'function') {
      throw new Error(`util/${file} no longer exports ${name}`);
    }
    module[name] = (...args) => {
      const result = original(...args);
      calls.push({ name, args, result });
      return result;
    };
  }
}

function record(run) {
  calls = [];
  run();
  return calls;
}

// ---------------------------------------------------------------------------
// Markdown helpers

const cell = text => String(text).replace(/[\\|]/g, '\\$&').replace(/\n/g, ' ');
const code = text => `\`${text}\``;
const row = cells => `| ${cells.map(cell).join(' | ')} |`;
const table = (head, rows) =>
  [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

function escapeProse(text) {
  return text
    .split(/(`[^`]*`|https?:\/\/(?:[^\s()>,]|\([^\s()]*\))+)/)
    .map((part, i) => {
      if (i % 2 === 0) return part.replace(/([\\*_[\]<>#|])/g, '\\$1');
      return part.startsWith('`') ? part : `<${part}>`;
    })
    .join('')
    .replace(/<([^>]+)\.>/g, '<$1>.');
}

// ---------------------------------------------------------------------------
// Doc comments

const TAG = /^[A-Z][A-Z/ ()]{2,}$/;
const SOURCE = /^(sources?|references?|see also|more information):?$/i;

/** The module doc comment as prose blocks and a list of source lines. */
function docComment(file) {
  const text = readFileSync(file, 'utf8');
  const match = /^\s*\/\*\*([\s\S]*?)\*\//.exec(text);
  if (!match) return { prose: '', sources: [] };

  const lines = match[1]
    .split('\n')
    .map(l => l.replace(/^\s*\* ?/, '').trimEnd());
  const prose = [];
  const sources = [];
  let inSources = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (SOURCE.test(trimmed)) inSources = true;
    else if (TAG.test(trimmed) && !/\d/.test(trimmed)) inSources = false;
    else (inSources ? sources : prose).push(line);
  }

  return { prose: proseBlocks(prose), sources: sourceList(sources) };
}

function proseBlocks(lines) {
  const blocks = [[]];
  const kind = line => {
    if (/^\s*([-*]|\d+\.) /.test(line)) return 'list';
    return /^\s{2,}/.test(line) ? 'indented' : 'text';
  };
  let last = '';
  for (const line of lines) {
    if (!line.trim()) {
      blocks.push([]);
      last = '';
    } else {
      let k = kind(line);
      // A wrapped sentence can start a line with "11. ".
      if (last === 'text' && /^\s*\d+\. /.test(line)) k = 'text';
      if (last === 'list' && k === 'indented') k = 'list';
      if (last && k !== last) blocks.push([]);
      blocks.at(-1).push(line);
      last = k;
    }
  }

  return blocks
    .filter(b => b.length)
    .map(b => {
      const k = kind(b[0]);
      if (k === 'indented') {
        const indent = Math.min(...b.map(l => l.search(/\S/)));
        return ['```text', ...b.map(l => l.slice(indent)), '```'].join('\n');
      }
      if (k === 'list') {
        const items = [];
        for (const line of b) {
          const item = /^\s*(?:[-*]|\d+\.) (.*)/.exec(line);
          if (item) items.push(item[1]);
          else items[items.length - 1] += ` ${line.trim()}`;
        }
        return items.map(i => `- ${escapeProse(i)}`).join('\n');
      }
      return escapeProse(b.map(l => l.trim()).join(' '));
    })
    .join('\n\n');
}

function sourceList(lines) {
  const items = [];
  for (const line of lines.map(l => l.trim()).filter(Boolean)) {
    const text = line.replace(/^[-*] /, '');
    // "(chapter 8)" on its own line describes the link above it, and text
    // without a link introduces the one below it.
    const open = items.length > 0 && !/https?:/.test(items.at(-1));
    if (items.length && (open || text.startsWith('('))) {
      items[items.length - 1] += ` ${text}`;
    } else {
      items.push(text);
    }
  }
  return items.map(escapeProse);
}

// ---------------------------------------------------------------------------
// What the validators do with their examples

/** validate() that treats a thrown ValidationError as a rejection. */
function check(validator, value) {
  try {
    return validator.validate(value);
  } catch (error) {
    return { isValid: false, error };
  }
}

const DIGITS = '0123456789';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Single-character changes to a number, last position first. */
function* changes(value) {
  for (let i = value.length - 1; i >= 0; i -= 1) {
    const set = [DIGITS, LETTERS].find(s => s.includes(value[i])) ?? '';
    for (let step = 1; step < set.length; step += 1) {
      const next = set[(set.indexOf(value[i]) + step) % set.length];
      yield {
        value: value.slice(0, i) + next + value.slice(i + 1),
        what: `character ${i + 1} changed from ${code(value[i])} to ${code(next)}`,
      };
    }
  }
}

function* mistakes(value) {
  yield { value: value.slice(0, -1), what: 'last character missing' };
  yield { value: `${value}0`, what: 'one character too many' };
  yield* changes(value);
  const middle = Math.floor(value.length / 2);
  yield {
    value: `${value.slice(0, middle)}?${value.slice(middle + 1)}`,
    what: `character ${middle + 1} is not a letter or digit`,
  };
}

/** The first mistake that gives each kind of error, over all examples. */
function rejections(validator) {
  const found = new Map();
  for (const example of validator.examples) {
    for (const mistake of mistakes(validator.compact(example))) {
      const result = check(validator, mistake.value);
      if (!result.isValid && !found.has(result.error.name)) {
        found.set(result.error.name, { ...mistake, error: result.error });
      }
    }
  }
  return found;
}

// ---------------------------------------------------------------------------
// The worked check digit

const sumBlock = '<div class="check-sum" markdown>';

const ALGORITHMS = {
  luhnChecksum: ['Luhn', 'luhn'],
  luhnChecksumValidate: ['Luhn', 'luhn'],
  luhnChecksumValue: ['Luhn', 'luhn'],
  luhnChecksumDigit: ['Luhn', 'luhn'],
  verhoeffValidate: ['Verhoeff', 'verhoeff'],
  mod97base10Validate: ['ISO 7064 Mod 97, 10', 'iso-7064-mod-97-10'],
  mod97CheckDigits: ['ISO 7064 Mod 97, 10', 'iso-7064-mod-97-10'],
  checkIban: ['ISO 7064 Mod 97, 10', 'iso-7064-mod-97-10'],
  mod11mod10Validate: ['ISO 7064 Mod 11, 10', 'iso-7064-mod-11-10'],
  iso7064mod10x11validate: ['ISO 7064 Mod 11, 10', 'iso-7064-mod-11-10'],
};

function weightedSumTable([value, options]) {
  const {
    alphabet = DIGITS + LETTERS,
    reverse = false,
    weights = [1],
    modulus,
    sumByDigit = false,
  } = options;
  const chars = [...value];
  if (reverse) chars.reverse();
  const values = chars.map(c => alphabet.indexOf(c));
  const used = chars.map((_, i) => weights[i % weights.length]);
  const products = values.map((v, i) => v * used[i]);
  // A negative product means a character or weight the plain table can't show.
  if (!chars.length || products.some(p => p < 0) || !modulus) return null;

  const digitSum = n => [...String(n)].reduce((a, d) => a + Number(d), 0);
  const terms = sumByDigit ? products.map(digitSum) : products;
  const total = terms.reduce((a, b) => a + b, 0);
  const differs = values.some((v, i) => String(v) !== chars[i]);

  const rows = [
    ...(differs ? [['Value', ...values]] : []),
    ['Weight', ...used],
    ['Product', ...products],
    ...(sumByDigit ? [['Digits of product added', ...terms]] : []),
  ];
  return [
    sumBlock,
    table(
      [reverse ? 'Character, from the right' : 'Character', ...chars.map(code)],
      rows,
    ),
    '</div>',
    `The last row adds up to ${total}. Dividing ${total} by ${modulus} leaves a remainder of **${total % modulus}** (${total} mod ${modulus}).`,
  ].join('\n\n');
}

function workedExample(validator, source) {
  for (const example of validator.examples) {
    const made = record(() => check(validator, example));
    const seen = new Set();
    const unique = made.filter(c => {
      const key = JSON.stringify([c.name, c.args]);
      return seen.has(key) ? false : seen.add(key);
    });
    const sums = unique.filter(c => c.name === 'weightedSum');
    const tables = sums.map(c => weightedSumTable(c.args));
    const named = [
      ...new Set(unique.map(c => ALGORITHMS[c.name]).filter(Boolean)),
    ];
    if (tables.length && tables.length <= 4 && tables.every(Boolean)) {
      return [
        tables.length === 1
          ? `The weighted sum behind ${code(example)}:`
          : `The weighted sums computed for ${code(example)}, in order:`,
        ...tables,
        `How the remainder becomes the check digit is in ${source}.`,
      ].join('\n\n');
    }
    if (named.length) {
      const links = [...new Map(named.map(([n, a]) => [a, n]))]
        .map(([a, n]) => `[${n}](../../../concepts/check-digits.md#${a})`)
        .join(' and ');
      return `The check uses the ${links} algorithm. The code is in ${source}.`;
    }
  }
  return `The calculation is in ${source}.`;
}

// ---------------------------------------------------------------------------
// Collecting

const tables = [
  ['validatePerson', 'Person', library.personValidators],
  ['validateEntity', 'Entity', library.entityValidators],
  ['validateVat', 'VAT', library.euVat],
];

const names = new Intl.DisplayNames(['en'], { type: 'region' });
const nameOverrides = { HK: 'Hong Kong', MO: 'Macao', EU: 'European Union' };
const countryName = c => nameOverrides[c] ?? names.of(c);

/** Validator keys of a country and the files they come from. */
function files(directory) {
  const index = readFileSync(join(root, 'src', directory, 'index.ts'), 'utf8');
  return new Map(
    [...index.matchAll(/export \* as (\w+) from '\.\/(\w+)'/g)].map(m => [
      m[1],
      m[2],
    ]),
  );
}

function describe(directory, namespace, key, file, validator) {
  const path = `${directory}/${file}`;
  const source = `[\`src/${path}.ts\`](${repo}/src/${path}.ts)`;
  const rejected = rejections(validator);
  const usedBy = tables.filter(([, , t]) => t[namespace]?.includes(validator));
  const passport = key === 'passport';
  return {
    key,
    path,
    source,
    validator,
    rejected,
    title:
      key === 'passport'
        ? 'Passport'
        : validator.abbreviation || key.toUpperCase(),
    checkDigit: rejected.has('InvalidChecksum'),
    uses: passport ? ['Passport'] : usedBy.map(([, label]) => label),
    functions: passport ? ['validatePassport'] : usedBy.map(([f]) => f),
    doc: docComment(join(root, 'src', `${path}.ts`)),
  };
}

const countries = Object.keys(library.stdnum).map(namespace => {
  const directory = namespace.toLowerCase();
  const sources = files(directory);
  return {
    code: namespace,
    directory,
    name: countryName(namespace),
    numbers: Object.entries(library.stdnum[namespace]).map(
      ([key, validator]) => {
        if (!sources.has(key))
          throw new Error(`src/${directory}/index.ts: no file for ${key}`);
        return describe(directory, namespace, key, sources.get(key), validator);
      },
    ),
  };
});
countries.sort((a, b) => a.name.localeCompare(b.name, 'en'));

const general = {
  code: '',
  directory: 'gen',
  name: 'International',
  numbers: [...files('gen')].map(([key, file]) =>
    describe('gen', '', key, file, require(join(lib, 'gen', `${file}.js`))),
  ),
};
const all = [...countries, general];

// Two numbers of a country can share an abbreviation, such as si/emso and its
// older name si/jmbg. The key tells them apart.
for (const { numbers } of all) {
  const titles = numbers.map(n => n.title);
  for (const n of numbers)
    if (titles.filter(t => t === n.title).length > 1) n.title += ` (${n.key})`;
}

// ---------------------------------------------------------------------------
// DIFFERENCES.md

const differences = readFileSync(join(root, 'DIFFERENCES.md'), 'utf8');
const entries = new Map(
  differences
    .split(/^### /m)
    .slice(1)
    .map(text => [
      /^`([a-z]{2,}\/\w+)`: /.exec(text)?.[1],
      text.split(/^## /m)[0],
    ])
    .filter(([name]) => name)
    .map(([name, text]) => [name, text.slice(text.indexOf('\n')).trim()]),
);

const pages = new Map(
  all.flatMap(c => c.numbers.map(n => [n.path, `${c.directory}/${n.key}.md`])),
);
const linkNames = (text, prefix) =>
  text.replace(/`([a-z]{2,}\/\w+)`/g, (whole, name) =>
    pages.has(name) ? `[${whole}](${prefix}${pages.get(name)})` : whole,
  );

// ---------------------------------------------------------------------------
// Pages

const note = '<!-- Generated by tools/docs/generate.mjs. Do not edit. -->';

function numberPage(country, n) {
  const v = n.validator;
  const fields = [
    ['Country', `[${country.name}](index.md)`],
    ['Local name', v.localName],
    ['Import', code(`stdnum/${n.path}`)],
    ...(country.code
      ? [['Namespace', code(`stdnum.${country.code}.${n.key}`)]]
      : []),
    [
      'Used by',
      n.functions
        .map(f => `[\`${f}()\`](../../api.md#${f.toLowerCase()})`)
        .join(', ') || 'Called directly only',
    ],
    ['Written as', v.formats.map(code).join(' or ')],
    ['Check digit', n.checkDigit ? 'Checked' : 'Not checked: format only'],
  ];

  const accepted = v.examples.flatMap(example => {
    const compact = v.compact(example);
    const formatted = v.format(example);
    const inputs = [...new Set([formatted, compact])].filter(
      i => check(v, i).isValid,
    );
    return inputs.map(i => [
      code(i),
      'Valid',
      `compact: ${code(check(v, i).compact)}`,
    ]);
  });
  const rejected = [...n.rejected.values()].map(r => [
    code(r.value),
    `[\`${r.error.name}\`](../../errors.md#${r.error.name.toLowerCase()})`,
    r.what,
  ]);

  const entry = entries.get(n.path);
  return [
    note,
    `# ${n.title}: ${v.name}`,
    table(['Field', 'Value'], fields),
    n.doc.prose,
    '## Examples',
    table(['Input', 'Result', 'Detail'], [...accepted, ...rejected]),
    ...(n.checkDigit ? ['## Check digit', workedExample(v, n.source)] : []),
    ...(entry
      ? ['## Differs from python-stdnum', linkNames(entry, '../')]
      : []),
    '## Sources',
    n.doc.sources.length
      ? n.doc.sources.map(s => `- ${s}`).join('\n')
      : `None recorded in ${n.source}.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

const summary = n => [
  `[${n.title}](${n.key}.md)`,
  n.validator.name,
  n.uses.join(', ') || 'Other',
  code(n.validator.format(n.validator.examples[0])),
  n.checkDigit ? 'Checked' : 'Not checked',
];

function countryPage(country) {
  const numbers = country.numbers.length;
  const lead = country.code
    ? `${numbers} ${numbers === 1 ? 'number' : 'numbers'} for ${country.name}, country code ${code(country.code)}. Import them together from ${code(`stdnum/${country.directory}`)}.`
    : `Numbers that don't belong to a country. They are not part of the ${code('stdnum')} object: import each one from its own path.`;
  return [
    note,
    `# ${country.name}`,
    lead,
    table(
      ['Number', 'Name', 'Used for', 'Example', 'Check digit'],
      country.numbers.map(summary),
    ),
  ].join('\n\n');
}

const filter = '<div class="table-filter" markdown>';
const link = (n, prefix) => `[${n.title}](${prefix}${pages.get(n.path)})`;
const total =
  countries.reduce((a, c) => a + c.numbers.length, 0) + general.numbers.length;

const countryIndex = [
  note,
  '# Countries',
  `${countries.length} country codes and ${total} validators. Each number has a page with its format, examples and sources.`,
  filter,
  table(
    ['Country', 'Code', 'Numbers'],
    all.map(c => [
      `[${c.name}](${c.directory}/index.md)`,
      c.code ? code(c.code) : '',
      c.numbers.map(n => link(n, '')).join(', '),
    ]),
  ),
  '</div>',
].join('\n\n');

const listing = (title, lead, list) =>
  [
    // The table needs the width of the page's own table of contents.
    '---\nhide:\n  - toc\n---',
    note,
    `# ${title}`,
    lead,
    filter,
    table(
      [
        'Country',
        'Number',
        'Name',
        'Used for',
        'Example',
        'Written as',
        'Check digit',
      ],
      list.map(([c, n]) => [
        c.name,
        link(n, 'countries/'),
        n.validator.name,
        n.uses.join(', ') || 'Other',
        code(n.validator.format(n.validator.examples[0])),
        n.validator.formats.map(code).join(' or '),
        n.checkDigit ? 'Checked' : 'Not checked',
      ]),
    ),
    '</div>',
  ].join('\n\n');

const pairs = all.flatMap(c => c.numbers.map(n => [c, n]));
const pattern =
  'In the "Written as" column `n` is a digit, `a` a letter, `c` a digit or letter, and anything else stands for itself.';

const numbersPage = listing(
  'All numbers',
  `Every validator except passports, which are on [Passports](passports.md). ${pattern}`,
  pairs.filter(([, n]) => n.key !== 'passport'),
);
const passportPage = listing(
  'Passports',
  `The passport numbers [\`validatePassport()\`](api.md#validatepassport) checks. ${pattern}`,
  pairs.filter(([, n]) => n.key === 'passport'),
);
const vatPage = listing(
  'VAT numbers',
  `The numbers [\`validateVat()\`](api.md#validatevat) checks. A country that is not listed returns \`{ checked: false }\`. ${pattern}`,
  pairs.filter(([, n]) => n.uses.includes('VAT')),
);

const differencesPage = [
  note,
  linkNames(
    differences.replace(/^## Adding an entry\n[\s\S]*?(?=^## )/m, ''),
    'countries/',
  ).replace(
    /^### (.*)$/gm,
    (_, h) => `### ${h.replace(/\[(`[^`]+`)\]\([^)]*\)/g, '$1')}`,
  ),
].join('\n\n');

// ---------------------------------------------------------------------------
// Writing

const countriesDir = join(out, 'countries');
rmSync(countriesDir, { recursive: true, force: true });
mkdirSync(countriesDir, { recursive: true });
const write = (file, text) =>
  writeFileSync(join(out, file), `${text.trimEnd()}\n`);

write('countries/index.md', countryIndex);
for (const c of all) {
  mkdirSync(join(countriesDir, c.directory));
  write(`countries/${c.directory}/index.md`, countryPage(c));
  for (const n of c.numbers)
    write(`countries/${c.directory}/${n.key}.md`, numberPage(c, n));
}
write('numbers.md', numbersPage);
write('passports.md', passportPage);
write('vat-numbers.md', vatPage);
write('differences.md', differencesPage);

const config = readFileSync(join(root, 'mkdocs.yml'), 'utf8');
const marker = /^( *)- reference\/countries\/index\.md\n/m;
if (!marker.test(config))
  throw new Error('mkdocs.yml: no reference/countries/index.md in nav');
writeFileSync(
  join(root, 'mkdocs.gen.yml'),
  `# Generated from mkdocs.yml by tools/docs/generate.mjs. Do not edit.\n${config.replace(
    marker,
    (whole, indent) =>
      whole +
      all
        .map(
          c =>
            `${indent}- "${c.name}":\n${[
              'index.md',
              ...c.numbers.map(n => `"${n.title}": ${n.key}.md`),
            ]
              .map(
                item =>
                  `${indent}    - ${item.replace(/(\S+\.md)$/, `reference/countries/${c.directory}/$1`)}\n`,
              )
              .join('')}`,
        )
        .join(''),
  )}`,
);

const unsourced = pairs
  .filter(([, n]) => !n.doc.sources.length)
  .map(([, n]) => n.path);
console.log(`${all.length} countries, ${total} number pages`);
console.log(`${unsourced.length} validators record no source`);
if (process.argv.includes('--list-unsourced'))
  console.log(unsourced.join('\n'));
if (!existsSync(join(countriesDir, 'br', 'cpf.md')))
  throw new Error('nothing was written');
