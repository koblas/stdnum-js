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
// compiled validators, from their doc comments, from DIFFERENCES.md or from
// the git history, so to change a page change the source it comes from.
//
// Run it with `npm run docs:generate`, which compiles the library first.

import { execFileSync } from 'node:child_process';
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
const git = args =>
  execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });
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
const CHECK = /^check digits?:$/i;
const EXAMPLES = /^examples:$/i;

/** The module doc comment as prose blocks and a list of source lines. */
function docComment(file) {
  const text = readFileSync(file, 'utf8');
  const match = /^\s*\/\*\*([\s\S]*?)\*\//.exec(text);
  if (!match) return { prose: '', check: '', examples: '', sources: [] };

  const lines = match[1]
    .split('\n')
    .map(l => l.replace(/^\s*\* ?/, '').trimEnd());
  // "Check digit:", "Examples:" and "Sources:" on a line of their own start a
  // section, and an all-caps tag line ends it. An indented line is never a tag:
  // it can be a row of check letters.
  const parts = { prose: [], check: [], examples: [], sources: [] };
  let part = 'prose';
  for (const line of lines) {
    const trimmed = line.trim();
    const tag =
      TAG.test(trimmed) && !/\d/.test(trimmed) && !/^\s{2,}/.test(line);
    if (SOURCE.test(trimmed)) part = 'sources';
    else if (CHECK.test(trimmed)) part = 'check';
    else if (EXAMPLES.test(trimmed)) part = 'examples';
    else if (tag) part = 'prose';
    else parts[part].push(line);
  }

  return {
    prose: proseBlocks(parts.prose),
    check: proseBlocks(parts.check),
    examples: proseBlocks(parts.examples),
    sources: sourceList(parts.sources),
  };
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
  return items.map(escapeProse).map((item, _, all) =>
    item.replace(/<(https?:[^>]+)>/g, (_, url) => {
      const text = linkText(url);
      // Two links with the same text would look like the same source.
      const same = all
        .flatMap(i => [...i.matchAll(/<(https?:[^>]+)>/g)])
        .some(m => m[1] !== url && linkText(m[1]) === text);
      const label = same ? url.replace(/^https?:\/\/(www\.)?/, '') : text;
      return `[${label.replace(/[[\]\\*_<>`]/g, '\\$&')}](<${url}>)`;
    }),
  );
}

const upperFirst = text => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * What to call a source, worked out from its address: the site, and the page
 * when the address names it in words.
 */
function linkText(address) {
  // An archived copy is named after the page that it is a copy of.
  const original = /^https:\/\/web\.archive\.org\/web\/\d+\/(.+)$/.exec(
    address,
  );
  if (original) return `${linkText(original[1])} (archived copy)`;

  const { hostname, pathname, hash } = new URL(address);
  const decode = text => {
    try {
      return decodeURIComponent(text);
    } catch {
      return text;
    }
  };
  const words = text =>
    decode(text)
      .replace(/[-_+\s]+/g, ' ')
      .trim();
  const site = hostname.replace(/^www\d?\./, '');
  const parts = pathname.split('/').filter(Boolean);
  const last = parts.at(-1) ?? '';

  const wiki = /^(\w+)\.(?:m\.)?wikipedia\.org$/.exec(site);
  if (wiki && parts[0] === 'wiki') {
    const language = wiki[1] === 'en' ? '' : ` (${wiki[1]})`;
    const section = hash ? `, ${words(hash.slice(1))}` : '';
    return `Wikipedia${language}: ${words(parts.slice(1).join('/'))}${section}`;
  }
  const sheet = site === 'oecd.org' && /^(.+)-tin\.pdf$/i.exec(last);
  if (sheet) {
    const country = words(sheet[1])
      .split(' ')
      .map(w => (w === 'and' || w === 'UK' ? w : upperFirst(w.toLowerCase())))
      .join(' ');
    return `OECD: ${country} tax identification numbers`;
  }
  const purview = /^sit-defn-(.+)$/.exec(last);
  if (site === 'learn.microsoft.com' && purview)
    return `Microsoft Purview: ${upperFirst(words(purview[1]))}`;
  const prado = /\/prado\/\w+\/([\w-]+)\//.exec(pathname);
  if (prado) return `PRADO, the EU register of documents: ${prado[1]}`;
  if (site === 'github.com' && parts.length > 1) {
    const rest = parts.slice(/^(blob|tree)$/.test(parts[2]) ? 4 : 2);
    const inside = rest.length ? `, ${decode(rest.join('/'))}` : '';
    return `GitHub: ${parts[0]}/${parts[1]}${inside}`;
  }

  const page = words(last.replace(/\.(html?|pdf|aspx?|php|jspx?|xhtml)$/i, ''));
  const named =
    /\p{L}{3,} .*\p{L}{3,}/u.test(page) &&
    page.length <= 90 &&
    !/[%:]/.test(page);
  return named ? `${site}: ${upperFirst(page)}` : site;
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

/** The sum one weightedSum call makes, or null when a table can't show it. */
function sumOf([value, options]) {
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
  return { chars, values, used, products, terms, total, modulus, reverse };
}

function weightedSumTable(args) {
  const sum = sumOf(args);
  if (!sum) return null;
  const { chars, values, used, products, terms, total, modulus, reverse } = sum;
  const differs = values.some((v, i) => String(v) !== chars[i]);
  const byDigit = terms.some((term, i) => term !== products[i]);

  const rows = [
    ...(differs ? [['Value', ...values]] : []),
    ['Weight', ...used],
    ['Product', ...products],
    ...(byDigit ? [['Digits of product added', ...terms]] : []),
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

// How the remainder becomes the check digit is not read from the source. It is
// found by trying: many numbers that differ from the example in one character,
// each with every possible check character, and a note of which ones pass.

/** What checking a value gives, and the one weighted sum it makes, if any. */
function probe(validator, value) {
  let result;
  const made = record(() => {
    result = check(validator, value);
  });
  const sums = new Map(
    made
      .filter(c => c.name === 'weightedSum')
      .map(c => [JSON.stringify(c.args), c.args]),
  );
  const sum = sums.size === 1 ? sumOf([...sums.values()][0]) : null;
  return { valid: result.isValid, sum, summed: sum && sum.chars.join('') };
}

const replace = (value, i, c) => value.slice(0, i) + c + value.slice(i + 1);
const others = c =>
  [...([DIGITS, LETTERS].find(s => s.includes(c)) ?? '')].filter(x => x !== c);

function finalStep(validator, example, source) {
  const value = validator.compact(example);
  const base = probe(validator, value);
  if (!base.valid || !base.sum) return null;
  const { modulus } = base.sum;

  // A position is outside the sum when changing it leaves the summed
  // characters alone. One such position is the check character.
  const outside = [];
  const inside = [];
  for (let i = 0; i < value.length; i += 1) {
    const seen = others(value[i])
      .slice(0, 3)
      .map(c => probe(validator, replace(value, i, c)).summed)
      .filter(Boolean);
    if (seen.length && seen.every(s => s === base.summed)) outside.push(i);
    else if (seen.length) inside.push(i);
  }
  const bodies = [
    value,
    ...inside.flatMap(i => others(value[i]).map(c => replace(value, i, c))),
  ];

  if (outside.length === 0) {
    // The check character is part of the sum: every valid number gives the
    // same remainder.
    const remainders = new Set();
    let valid = 0;
    for (const body of bodies) {
      for (const p of [value.length - 1, 0]) {
        for (const c of DIGITS + LETTERS) {
          const tried = probe(validator, replace(body, p, c));
          if (tried.valid && tried.sum) {
            valid += 1;
            remainders.add(tried.sum.total % modulus);
          }
        }
      }
    }
    if (valid < 20 || remainders.size !== 1) return null;
    const covered =
      base.sum.chars.length === value.length
        ? 'every character'
        : 'every character in the table';
    return `The sum covers ${covered}, the check digit included. A number passes when the remainder is ${[...remainders][0]}.`;
  }
  if (outside.length !== 1) return null;

  const [p] = outside;
  const found = new Map();
  const reached = new Set();
  for (const body of bodies) {
    const sum = probe(validator, body).sum;
    if (!sum) continue;
    reached.add(sum.total % modulus);
    for (const c of DIGITS + LETTERS) {
      const tried = probe(validator, replace(body, p, c));
      if (tried.valid && tried.sum) {
        const r = tried.sum.total % modulus;
        found.set(r, (found.get(r) ?? new Set()).add(c));
      }
    }
  }
  const remainders = [...reached].sort((a, b) => a - b);
  if (remainders.length < Math.min(modulus, 8)) return null;
  if ([...found.values()].some(set => set.size !== 1)) return null;
  const digit = r => (found.has(r) ? [...found.get(r)][0] : null);
  const passing = remainders.filter(r => found.has(r));
  const failing = remainders.filter(r => !found.has(r));
  if (!passing.length) return null;

  const where =
    p === value.length - 1
      ? 'the last character'
      : `character ${p + 1} of the number`;
  const first = Number(digit(passing[0])) + passing[0];
  let rule;
  if (passing.every(r => digit(r) === String(r))) {
    rule = `The check digit is the remainder. It is ${where}.`;
  } else if (passing.every(r => digit(r) === String((modulus - r) % modulus))) {
    rule = `The check digit is ${modulus} minus the remainder${passing.includes(0) ? `, and a remainder of 0 gives ${code('0')}` : ''}. It is ${where}.`;
  } else if (
    passing.length > 3 &&
    passing.every(r => digit(r) === String(first - r))
  ) {
    rule = `The check digit is ${first} minus the remainder. It is ${where}.`;
  } else {
    rule = [
      `The check digit is ${where}. Each remainder gives this check digit:`,
      table(
        ['Remainder', ...passing],
        [['Check digit', ...passing.map(r => code(digit(r)))]],
      ),
    ].join('\n\n');
  }
  const unreached = [...Array(modulus).keys()].filter(r => !reached.has(r));
  const none = [
    failing.length
      ? `No check digit passes for a remainder of ${failing.join(' or ')}, so such a number is never valid.`
      : '',
    // A remainder that starts a second calculation is not reached here.
    unreached.length && modulus <= 11
      ? `A remainder of ${unreached.join(' or ')} is handled in another way: see ${source}.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
  return [
    rule,
    none,
    'This was found by running the validator on many numbers, not read from a specification.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function workedExample(validator, n, source) {
  const written = Boolean(n.doc.check);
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
        (tables.length === 1 &&
          !written &&
          finalStep(validator, example, source)) ||
          (written
            ? ''
            : `How the remainder becomes the check digit is in ${source}.`),
      ]
        .filter(Boolean)
        .join('\n\n');
    }
    if (named.length) {
      const links = [...new Map(named.map(([n, a]) => [a, n]))]
        .map(([a, n]) => `[${n}](../../../concepts/check-digits.md#${a})`)
        .join(' and ');
      // A written explanation may use the algorithm for only a part.
      return written
        ? `The page on check digits describes ${links}. The code is in ${source}.`
        : `The check uses the ${links} algorithm. The code is in ${source}.`;
    }
  }
  return written
    ? `The code is in ${source}.`
    : `The calculation is in ${source}.`;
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
// History
//
// The History section of a number's page comes from the git log: the commit
// that added the validator's file, and each fix or feature that changed it.
// CHANGELOG.md can't be the source, because it has no entries for versions
// 1.4.1 to 1.12.6. The site is published from a full clone
// (.github/workflows/docs.yml). A clone without the whole history falls back
// to the changelog lines that name the validator, and says so on the page.

const project = repo.replace('/blob/main', '');

// "chore(main): release 1.19.1 (#350)", "chore(release): 1.12.6 [skip ci]" and
// "Release 0.0.9" each mark a release. It holds the commits before it.
const RELEASE =
  /^(?:chore\(main\): release|chore\(release\):|Release) v?(\d+\.\d+\.\d+)/i;
// A fix to the tools, not to a number.
const TOOLING = /\b(lint\w*|eslint|prettier|packages?)\b/i;
// A commit that changes more validators than this changes the whole library.
const WIDE = 100;
const KINDS = { fix: 'Fix', feat: 'New', feature: 'New' };

/** "fix(ca/sin): reject numbers (#211)" as its type, its text and its link. */
function subjectParts(subject, sha) {
  const [, type = '', rest] = /^(?:(\w+)(?:\([^)]*\))?!?:\s+)?(.*)$/.exec(
    subject,
  );
  const pulls = [...rest.matchAll(/\(#(\d+)\)/g)].map(m => m[1]);
  return {
    type: type.toLowerCase(),
    text: upperFirst(rest.replace(/\s*\(#\d+\)/g, '').trim()),
    link: pulls.length
      ? `[#${pulls.at(-1)}](${project}/pull/${pulls.at(-1)})`
      : `[${sha.slice(0, 7)}](${project}/commit/${sha})`,
  };
}

const semver = version => version.split('.').map(Number);
const before = (a, b) => {
  const [x, y] = [semver(a), semver(b)];
  return (x[0] - y[0] || x[1] - y[1] || x[2] - y[2]) < 0;
};
/** Whether release `next` is the one that follows release `previous`. */
function follows(previous, next) {
  const [a, b] = [semver(previous), semver(next)];
  if (a[0] !== b[0]) return b[0] === a[0] + 1 && b[1] === 0 && b[2] === 0;
  if (a[1] !== b[1]) return b[1] === a[1] + 1 && b[2] === 0;
  return b[2] === a[2] || b[2] === a[2] + 1;
}

// The release of each commit that CHANGELOG.md lists. Some old releases have
// no release commit, and the changelog is then the only record of them.
const listedIn = new Map();
{
  let version = '';
  for (const line of readFileSync(join(root, 'CHANGELOG.md'), 'utf8').split(
    '\n',
  )) {
    version = /^#{1,3} \[?(\d+\.\d+\.\d+)\]?/.exec(line)?.[1] ?? version;
    const sha = /\/commit\/([0-9a-f]{40})\)/.exec(line)?.[1];
    if (sha && version) listedIn.set(sha, version);
  }
}

/**
 * The rows of each validator's History table, newest first, or null when this
 * clone doesn't have the whole history.
 */
function gitHistory() {
  let log = '';
  try {
    if (git(['rev-parse', '--is-shallow-repository']).trim() !== 'false')
      return null;
    log = git([
      'log',
      '--topo-order',
      '--no-renames',
      '--name-status',
      '--format=commit %H %cs %s',
    ]);
  } catch {
    return null;
  }

  const commits = [];
  // The release that holds the commit being read. Empty for the newest
  // commits, which no release holds yet.
  let version = '';
  // The releases in the order they are met, newest first.
  const met = [];
  for (const line of log.split('\n')) {
    const head = /^commit ([0-9a-f]{40}) (\d{4}-\d{2}-\d{2}) (.*)$/.exec(line);
    const file = /^([AM])\tsrc\/([a-z]+\/\w+)\.ts$/.exec(line);
    if (head) {
      const [, sha, date, subject] = head;
      const listed = listedIn.get(sha);
      const marked = RELEASE.exec(subject)?.[1];
      if (marked) version = marked;
      else if (listed && (!version || before(listed, version)))
        version = listed;
      if (version && met.at(-1) !== version) met.push(version);
      commits.push({
        date,
        version,
        sure: listed === version,
        ...subjectParts(subject, sha),
        added: [],
        changed: [],
      });
    } else if (file && commits.length) {
      commits.at(-1)[file[1] === 'A' ? 'added' : 'changed'].push(file[2]);
    }
  }
  // Where a release was not recorded, a commit is given the next release that
  // was. Its real release can be an earlier one, and the table says so.
  const unsure = new Set(
    met.filter(
      (release, i) => i === met.length - 1 || !follows(met[i + 1], release),
    ),
  );

  const rows = new Map();
  const add = (name, commit, kind) =>
    rows.set(name, [
      ...(rows.get(name) ?? []),
      {
        ...commit,
        kind,
        version:
          commit.version && unsure.has(commit.version) && !commit.sure
            ? `${commit.version} or earlier`
            : commit.version,
      },
    ]);
  for (const commit of commits) {
    for (const name of commit.added) add(name, commit, 'Added');
    const kind = KINDS[commit.type];
    if (kind && commit.changed.length <= WIDE && !TOOLING.test(commit.text))
      for (const name of commit.changed) add(name, commit, kind);
  }
  return rows;
}
const historyRows = gitHistory();

// The fallback: one changelog line per pull request, "* **ca/bn, ca/gst:**
// text ([#349](link)) ([b33a5ec](link))", for the validators that it names.
const releases = [];
if (!historyRows) {
  console.log(
    'History: this clone does not have the whole git history, so the tables come from CHANGELOG.md and are not complete',
  );
  const sections = { 'Bug Fixes': 'Fix', Features: 'New' };
  let version = '';
  let date = '';
  let kind = '';
  const lines = readFileSync(join(root, 'CHANGELOG.md'), 'utf8').split('\n');
  for (const line of lines) {
    const release =
      /^#{1,3} \[?(\d+\.\d+\.\d+)\]?.*\((\d{4}-\d{2}-\d{2})\)$/.exec(line);
    const section = /^### (.+)$/.exec(line);
    const item = /^\* (?:\*\*([^*]+):\*\* )?(.*)$/.exec(line);
    if (release) [, version, date] = release;
    else if (section) kind = sections[section[1]] ?? '';
    else if (item && version && kind) {
      const [, scope = '', rest] = item;
      const sha = /\/commit\/([0-9a-f]{40})\)/.exec(rest)?.[1] ?? '';
      const text = rest
        .replace(/\[#(\d+)\]\([^)]*\)/g, '#$1')
        .replace(/ \(\[[0-9a-f]{7,}\]\([^)]*\)\)/g, '');

      // "ca/bn", "de.svnr" and the old scope "de_stnr" name a validator. A
      // country scope names the ones in brackets: "**ae:** add ... (eid, tin)".
      const named = [
        ...`${scope} ${text}`.matchAll(/\b([a-z]{2,3})[/.]([a-z]\w*)/g),
        ...scope.matchAll(/^([a-z]{2,3})_(\w+)$/g),
      ].map(m => `${m[1]}/${m[2]}`);
      const plain = text.replace(/\s*\(#\d+\)/g, '').trim();
      const listed = /^[a-z]{2,3}$/.test(scope)
        ? (/\(([a-z_0-9, ]+)\)$/.exec(plain)?.[1].split(/, */) ?? []).map(
            key => `${scope}/${key}`,
          )
        : [];
      releases.push({
        date,
        version,
        kind,
        ...subjectParts(text, sha || '0000000'),
        validators: new Set([...named, ...listed]),
      });
    }
  }
}

// ---------------------------------------------------------------------------
// Pages

const note = '<!-- Generated by tools/docs/generate.mjs. Do not edit. -->';

// The longest title and description that search engines tend to show in full.
// The theme adds " - stdnum" to a title.
const maxTitle = 65;
const maxDescription = 160;
const seen = new Set();

/** The first of `options` that fits, or the last one. */
const fitting = (options, max) =>
  options.find(o => o.length <= max) ?? options.at(-1);

/** Front matter with the title and description that search engines show. */
function frontMatter(title, description, rest = '') {
  if (title.length > maxTitle)
    throw new Error(`Title over ${maxTitle} characters: ${title}`);
  if (description.length > maxDescription)
    throw new Error(
      `Description over ${maxDescription} characters: ${description}`,
    );
  for (const text of [title, description]) {
    if (seen.has(text))
      throw new Error(`Two pages have the same title or description: ${text}`);
    seen.add(text);
  }
  // A JSON string is also a YAML string.
  return `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n${rest}---`;
}

/** What people call a number, in letters a search in English can match. */
function searchName(n) {
  if (n.key === 'passport') return 'passport number';
  const { abbreviation, localName } = n.validator;
  const key = n.key.toUpperCase();
  if (!abbreviation)
    return /^[\p{Script=Latin}' -]{1,30}$/u.test(localName) ? localName : key;
  return /\p{Script=Latin}/u.test(n.title)
    ? n.title.replace(/\.$/, '')
    : `${key} (${n.title})`;
}

// Numbers named after the local word for VAT, in countries that validateVat()
// doesn't cover.
const vatKeys = ['vat', 'vsk', 'tva', 'mva'];

/**
 * The name for the search title. People search for "VAT number", so the VAT
 * number of a country says so before its local name. A general tax number that
 * is also used for VAT, such as the Argentinian CUIT, keeps its own name.
 */
function titleName(n) {
  const name = searchName(n);
  const vat =
    /\bVAT\b/i.test(n.validator.name) &&
    (n.uses.includes('VAT') || vatKeys.includes(n.key));
  if (!vat) return name;
  return /^vat\b/i.test(name)
    ? name.replace(/^vat(?: reg)?(?: no)?\b/i, 'VAT number')
    : `VAT number (${name.replace(/ \((.*)\)$/, ', $1')})`;
}

function numberFrontMatter(country, n) {
  const v = n.validator;
  const name = searchName(n);
  const subject = country.code ? `${country.name} ${name}` : name;
  const heading = country.code
    ? `${country.name} ${titleName(n)}`
    : titleName(n);
  const local =
    v.localName && ![name, v.name].includes(v.localName)
      ? ` (${v.localName.trim()})`
      : '';
  const english = n.key === 'passport' ? '' : `, ${v.name},`;
  const example = `looks like ${v.format(v.examples[0])}.`;
  const parts = n.checkDigit ? 'format and check digit' : 'format';
  const long = `Its ${parts}, and how to validate it in JavaScript and TypeScript.`;
  const short = `How to validate its ${parts} in JavaScript.`;

  return frontMatter(
    fitting(
      [
        `${heading}: ${n.checkDigit ? parts : 'format and validation'}`,
        `${heading}: format`,
        heading,
      ],
      maxTitle,
    ),
    fitting(
      [
        `The ${subject}${local}${english} ${example} ${long}`,
        `The ${subject}${local}${english} ${example} ${short}`,
        `The ${subject}${english} ${example} ${short}`,
        `The ${subject} ${example} ${short}`,
      ],
      maxDescription,
    ),
  );
}

function countryFrontMatter(country) {
  const names = country.numbers.map(searchName);
  const list = new Intl.ListFormat('en');
  const lists = names.map((_, i) =>
    list.format(i ? [...names.slice(0, -i), `${i} more`] : names),
  );
  const onlyPassport = country.numbers.every(n => n.key === 'passport');
  const kind = onlyPassport
    ? 'passport number'
    : ['EU', ''].includes(country.code)
      ? 'number'
      : 'ID and tax number';

  return frontMatter(
    `${country.name} ${kind} validation`,
    fitting(
      lists.map(
        l =>
          `Validate ${country.code ? country.name : 'international'} numbers in JavaScript and TypeScript: ${l}. With formats, examples and sources.`,
      ),
      maxDescription,
    ),
  );
}

const latin = text => /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}°]+$/u.test(text);
const words = text =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/**
 * Who has the number, said only when two things agree: the lookup tables, and
 * the `isIndividual` and `isCompany` fields that the examples give.
 */
function holder(n) {
  const person = n.uses.includes('Person');
  const entity = n.uses.includes('Entity');
  const results = n.validator.examples
    .map(example => check(n.validator, example))
    .filter(result => result.isValid);
  const people = results.some(result => result.isIndividual);
  const companies = results.some(result => result.isCompany);

  if (person && entity && people && companies)
    return ' People and companies can both have it.';
  if (person && !entity && people && !companies)
    return ' It is a number for people.';
  if (entity && !person && companies && !people)
    return ' It is a number for companies and other organizations.';
  return '';
}

/**
 * The sentence a page opens with: what the number is, who has it and what it
 * looks like. All of it comes from the validator and the lookup tables.
 */
function lead(country, n) {
  const v = n.validator;
  const example = code(v.format(v.examples[0]));
  const localName = v.localName.trim();
  if (n.key === 'passport') {
    const local = localName ? ` (${localName})` : '';
    return `The ${country.name} passport number${local} looks like ${example}.`;
  }

  const short = (v.abbreviation ?? '').replace(/\.$/, '');
  const subject = short || (latin(localName) ? localName : '');
  const said = words(`${subject} ${v.name}`);
  // Brackets inside brackets are hard to read, so commas take their place.
  const nested = /[()]/.test(`${subject}${localName}`);
  const local = !(localName && words(localName).some(w => !said.includes(w)))
    ? ''
    : nested
      ? `, ${localName},`
      : ` (${localName})`;
  // "The Tax Code is the Tax Code" says nothing.
  const repeats = words(subject).every(w => words(v.name).includes(w));
  const first =
    subject && !repeats
      ? `${short ? 'The ' : ''}${subject}${local} is the ${v.name}.`
      : `This is the ${v.name}${local}.`;
  return `${first}${holder(n)} It looks like ${example}.`;
}

/**
 * The doc comment without its first line, when that line only repeats the name,
 * local name and abbreviation that the opening sentence already gives.
 */
function proseAfterLead(country, n) {
  const [first, ...rest] = n.doc.prose.split('\n\n');
  const v = n.validator;
  const known = words(
    `${n.title} ${n.key} ${v.abbreviation ?? ''} ${v.localName} ${v.name} ${country.name} the a an of number`,
  );
  const repeats =
    /^[^\n]{1,160}\.$/.test(first) &&
    /\(.*\)\.$/.test(first) &&
    words(first.replace(/\\/g, '')).every(w => known.includes(w));
  return repeats ? rest.join('\n\n') : n.doc.prose;
}

const quote = text => `'${text.replace(/[\\']/g, '\\$&')}'`;

const guides = {
  validatePerson: ['How to validate by country code', 'validate-by-country'],
  validateEntity: ['How to validate by country code', 'validate-by-country'],
  validateVat: ['How to validate a VAT number', 'validate-vat'],
  validatePassport: ['How to validate a passport number', 'validate-passports'],
};

/**
 * The code that checks this number. Each value after `// =>` comes from
 * running the line, so the page can't state a result the library doesn't give.
 */
function usage(n) {
  const v = n.validator;
  const module = require(join(lib, `${n.path}.js`));
  for (const name of ['validate', 'format'])
    if (typeof module[name] !== 'function')
      throw new Error(`src/${n.path}.ts: no ${name} export`);

  const compact = v.compact(v.examples[0]);
  const formatted = v.format(compact);
  const good = [formatted, compact].find(value => check(v, value).isValid);
  if (!good) throw new Error(`src/${n.path}.ts: the first example is rejected`);
  // A mistake that validate() answers with an error. A few validators throw.
  const bad = [
    'InvalidChecksum',
    'InvalidComponent',
    'InvalidLength',
    'InvalidFormat',
  ]
    .map(name => n.rejected.get(name))
    .filter(Boolean)
    .find(mistake => {
      try {
        return (
          module.validate(mistake.value).error?.name === mistake.error.name
        );
      } catch {
        return false;
      }
    });
  const formats = formatted !== compact;

  const lines = [
    `import { ${formats ? 'format, ' : ''}validate } from 'stdnum/${n.path}';`,
    '',
    `validate(${quote(good)}).isValid; // => true`,
    ...(bad
      ? [
          `validate(${quote(bad.value)}).error?.name; // => ${quote(bad.error.name)}`,
        ]
      : []),
    ...(formats
      ? [`format(${quote(compact)}); // => ${quote(formatted)}`]
      : []),
  ];

  const calls = n.functions.map(
    f => `[\`${f}()\`](../../api.md#${f.toLowerCase()})`,
  );
  const guide = guides[n.functions[0]];
  const byCountry = calls.length
    ? ` ${new Intl.ListFormat('en').format(calls)} also ${calls.length > 1 ? 'try' : 'tries'} this validator, for code that gets the country when it runs. [${guide[0]}](../../../guides/${guide[1]}.md) shows the steps.`
    : '';
  return [
    ['```ts', ...lines, '```'].join('\n'),
    `The code is the same in JavaScript and TypeScript.${byCountry}`,
  ].join('\n\n');
}

/** Links to the other numbers of the country, so each page leads to the rest. */
function related(country, n) {
  const others = country.numbers.filter(o => o !== n);
  if (!others.length) return [];
  return [
    '## Related numbers',
    `Also on the [${country.name}](index.md) page:`,
    others
      .map(o => `- [${o.title}](${o.key}.md): ${o.validator.name}`)
      .join('\n'),
  ];
}

const examplesNote =
  'By the rule of this project, a valid example is an official sample or a made-up value that passes the checks, never the number of a real person. A made-up number can still match an issued one by chance. Each rejected input is a valid example with the one change that the Detail column names. [Where the rules come from](../../../concepts/where-rules-come-from.md#the-examples) has more.';

// A table whose cells are already Markdown. A column separator inside a cell
// is written as its HTML entity, which leaves the Markdown of the cell alone.
const markdownTable = (head, rows) =>
  [head, head.map(() => '---'), ...rows]
    .map(
      cells => `| ${cells.map(c => c.replace(/\|/g, '&#124;')).join(' | ')} |`,
    )
    .join('\n');

/** How the validator came to be what it is, newest change first. */
function history(n) {
  const names = [n.path, `${n.path.split('/')[0]}/${n.key}`];
  const changes = historyRows
    ? (historyRows.get(n.path) ?? [])
    : releases.filter(change =>
        names.some(name => change.validators.has(name)),
      );
  const rows = changes.map(change => [
    // Hyphens that don't break, so a date stays on one line.
    change.date.replace(/-/g, '&#8209;'),
    change.version || 'Not released yet',
    change.kind,
    `${escapeProse(change.text)} (${change.link})`,
  ]);
  const commits = `[history of \`src/${n.path}.ts\`](${repo.replace('/blob/', '/commits/')}/src/${n.path}.ts)`;
  const note = historyRows
    ? `The table lists the commit that added this validator, and each fix or new feature that changed it since. The Change column is the title of the commit, and its link leads to the pull request or the commit. Changes to the whole library, and changes to comments only, are left out. The ${commits} has every change.`
    : `This build did not have the git history, so the table comes from the [changelog](${repo}/CHANGELOG.md), which has gaps. The ${commits} has every change.`;
  return [
    rows.length
      ? markdownTable(['Date', 'Version', 'Kind', 'Change'], rows)
      : '',
    rows.length ? note : `No change is recorded here. ${note}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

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
    ['Check digit', checkDigitLabel(n)],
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
    numberFrontMatter(country, n),
    note,
    `# ${n.title}: ${v.name}`,
    lead(country, n),
    table(['Field', 'Value'], fields),
    proseAfterLead(country, n),
    '## Validate it in JavaScript',
    usage(n),
    '## Examples',
    table(['Input', 'Result', 'Detail'], [...accepted, ...rejected]),
    n.doc.examples,
    examplesNote,
    '## What is checked',
    checkedList(n),
    ...(n.checkDigit
      ? ['## Check digit', n.doc.check, workedExample(v, n, n.source)]
      : []),
    ...(entry
      ? ['## Differs from python-stdnum', linkNames(entry, '../')]
      : []),
    '## Sources',
    n.doc.sources.length
      ? n.doc.sources.map(s => `- ${s}`).join('\n')
      : `None recorded in ${n.source}.`,
    '## History',
    history(n),
    ...related(country, n),
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** Whether the validator can report an error, from its source and a run. */
function canReport(n, name) {
  if (name === 'InvalidChecksum') return n.checkDigit;
  const text = readFileSync(join(root, 'src', `${n.path}.ts`), 'utf8');
  const used = text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
  return used.includes(name) || n.rejected.has(name);
}

function checkDigitLabel(n) {
  if (n.checkDigit) return 'Checked';
  return canReport(n, 'InvalidComponent')
    ? 'Not checked'
    : 'Not checked: format only';
}

/**
 * The error for a character that isn't allowed. Some validators report it as
 * InvalidComponent, or as InvalidChecksum in the place of the check digit.
 */
function characterError(n) {
  if (canReport(n, 'InvalidFormat')) return 'InvalidFormat';
  const v = n.validator;
  const errors = v.examples.flatMap(example => {
    const value = v.compact(example);
    return [...value].map(
      (_, i) => check(v, replace(value, i, '?')).error?.name,
    );
  });
  const known = ['InvalidComponent', 'InvalidChecksum'];
  return errors.includes('InvalidComponent') &&
    errors.every(e => known.includes(e))
    ? 'InvalidComponent'
    : 'InvalidFormat';
}

/** The kinds of error the validator can report. */
function checkedList(n) {
  const row = (label, name, link) =>
    `| ${label} | ${canReport(n, name) ? `Yes: [\`${name}\`](../../errors.md#${link})` : 'No'} |`;
  return [
    '| Check | Done |',
    '| --- | --- |',
    row('The length', 'InvalidLength', 'invalidlength'),
    row(
      'Which characters are allowed, and where',
      characterError(n),
      characterError(n).toLowerCase(),
    ),
    row('The check digit', 'InvalidChecksum', 'invalidchecksum'),
    row(
      'Parts with a meaning, such as a date or a region code',
      'InvalidComponent',
      'invalidcomponent',
    ),
    '| Whether the number was issued | No: see [What a valid number means](../../../concepts/what-valid-means.md) |',
  ].join('\n');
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
    countryFrontMatter(country),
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
  frontMatter(
    'ID, tax and VAT number formats by country',
    'Every country that stdnum covers, with the ID, tax, VAT and passport numbers it validates. Each number has a page with its format, examples and sources.',
  ),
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

const listing = (title, search, lead, list) =>
  [
    // The table needs the width of the page's own table of contents.
    frontMatter(search.title, search.description, 'hide:\n  - toc\n'),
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
  {
    title: 'National ID and tax number formats: full list',
    description:
      'One table of the national ID, tax, VAT, company and bank numbers that stdnum validates, with the country, an example and the format of each.',
  },
  `Every validator except passports, which are on [Passports](passports.md). ${pattern}`,
  pairs.filter(([, n]) => n.key !== 'passport'),
);
const passportPage = listing(
  'Passports',
  {
    title: 'Passport number formats by country',
    description:
      'The passport number format of each country that validatePassport checks, with an example. Search the table by country.',
  },
  `The passport numbers [\`validatePassport()\`](api.md#validatepassport) checks. ${pattern}`,
  pairs.filter(([, n]) => n.key === 'passport'),
);
const vatPage = listing(
  'VAT numbers',
  {
    title: 'VAT number formats by country',
    description:
      'The VAT number format of each country that validateVat checks, with an example and whether it has a check digit.',
  },
  `The numbers [\`validateVat()\`](api.md#validatevat) checks. A country that is not listed returns \`{ checked: false }\`. ${pattern}`,
  pairs.filter(([, n]) => n.uses.includes('VAT')),
);

const differencesPage = [
  frontMatter(
    'Differences from python-stdnum',
    'The numbers where stdnum for JavaScript gives a different answer from python-stdnum on purpose, with the reason and the source for each.',
  ),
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
