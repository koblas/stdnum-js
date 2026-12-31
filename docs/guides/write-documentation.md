---
title: "How to write and preview a documentation page"
description: "How to write a page for the stdnum documentation site: where it belongs, how to show code that is tested, and how to preview it."
---

# How to write documentation

The site is built by [Zensical](https://zensical.org) from `mkdocs.yml` and `docs/`. It follows the [Divio documentation system](https://docs.divio.com/documentation-system/): each page is a tutorial, a concept, a how-to guide or reference, never a mix of them.

## 1. Decide whether to write by hand

The pages for countries and numbers, [All numbers](../reference/numbers.md), [VAT numbers](../reference/vat-numbers.md), [Passports](../reference/passports.md) and [Differences from python-stdnum](../reference/differences.md) are generated. To change one, change its source:

| To change | Edit |
| --- | --- |
| The description or the sources of a number | The comment at the top of `src/<country>/<number>.ts` |
| How the check digit is calculated | A `Check digit:` section in that comment. The weighted sum table and the "What is checked" table are made by running the validator |
| Its name, examples or pattern | The `name`, `localName`, `abbreviation`, `examples` or `formats` property |
| The opening sentence | The same properties, and the lists in `src/index.ts`. The generator writes the sentence |
| Where the examples come from | An `Examples:` section in that comment |
| The code example | Nothing: the generator runs the validator on its first example |
| The History section | The titles of pull requests. The build reads the git log for the commit that added the validator and each `fix` or `feat` that changed it, so build from a full clone to see every row |
| The python-stdnum section | `DIFFERENCES.md` |
| The layout of these pages | `tools/docs/generate.mjs` |
| The link preview and the breadcrumb data of every page | `tools/docs/overrides/main.html` |

## 2. Pick the kind of page

| The reader wants to | Kind | Where |
| --- | --- | --- |
| Learn by doing | Tutorial | `docs/tutorials/` |
| Understand how or why | Concept | `docs/concepts/` |
| Get one task done | How-to, titled "How to …" | `docs/guides/` |
| Look something up | Reference | `docs/reference/` |

Add a new page to `nav` in `mkdocs.yml`. Start the page with a title and a description for search engines. The title has 20 to 65 characters. It must make sense to a reader who sees only that line in a list of search results. The description has 50 to 160 characters, and search engines show it under the title. Each page needs its own:

```yaml
---
title: "How to validate a VAT number in JavaScript"
description: "Validate a VAT number in JavaScript or TypeScript with validateVat."
---
```

The heading of the page and its name in the menu stay short: "How to validate a VAT number".

## 3. Show code that runs

Every `ts` block is type checked and run by `npm test`. Each block is a complete program, so it has its own imports. Write the value of an expression after `// =>` and the test compares it:

```ts
import { BR } from 'stdnum';

BR.cpf.format('39053344705'); // => '390.533.447-05'
```

## 4. Write plainly

Write for a 10th-grade reader, who may not be a programmer and may read English as a second language.

- Keep most sentences under 20 words, with one idea in each.
- Pick the common word: "has", not "consists of".
- Leave out idioms and figures of speech.
- Explain a term the first time, or add it to the [Glossary](../concepts/glossary.md).
- Never drop a number or a caveat to make a sentence shorter.

The same goes for the comment at the top of a validator, which becomes the text of the number's page.

## 5. Preview and check

You need [uv](https://docs.astral.sh/uv/). Preview the site at <http://localhost:8000>:

```bash
npm run docs:serve
```

Then build it to `out/site`. The build fails on a broken link:

```bash
npm run docs
```

With Claude Code, `/docs` applies these rules and `/docs-audit` reports pages that break them.
