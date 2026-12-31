---
name: docs
description: Write or update a page of the stdnum documentation site (mkdocs.yml plus docs/), or document a change to the public API. Decides between the generated pages and the hand-written ones, picks the kind of page (tutorial, concept, how-to, reference), and runs the checks. Use when a change adds an export, an error, an option or a behavior a user can see, or when asked to write or fix a page.
argument-hint: "<change to document, or the page to write or fix>"
---

# Document a change

Document this: $ARGUMENTS

`docs/guides/write-documentation.md` is the version of these rules for contributors. `.claude/rules/docs-voice.md` is how a page reads: a 10th-grade reading level, plain words, short sentences. Read it before you write a sentence, and check your draft against its "Reading level" section before you finish.

## 1. Find what a reader can now see

Read the diff or the code, and list what changed for a user: an export, a field, an error, a country, a rule. Never write from memory. Run the library to see what it does.

## 2. Generated or hand-written

`tools/docs/generate.mjs` writes `docs/reference/countries/`, `numbers.md`, `vat-numbers.md`, `passports.md` and `differences.md`. They are not committed. Never edit them: change the source.

| Wrong or missing | Fix it in |
| --- | --- |
| A number's description or sources | The doc comment at the top of `src/<cc>/<name>.ts` |
| Name, examples, pattern | The validator's properties. `name` and `localName` are published in the heading and in the search description, so check their spelling |
| The text of a source link | `linkText()` in `tools/docs/generate.mjs` works it out from the address. Words in brackets after the address in the doc comment are kept, so use them to say which part of the source counts |
| The search title or description of a generated page | `numberFrontMatter()` and `countryFrontMatter()` in `tools/docs/generate.mjs`. The build fails when one is too long or two pages share one |
| A difference from python-stdnum | `DIFFERENCES.md`, in its entry format |
| "Used by" | `personValidators`, `entityValidators` or `euVat` in `src/index.ts` |
| The opening sentence | `lead()` in `tools/docs/generate.mjs` writes it from `name`, `localName`, `abbreviation` and the first example. It says who has the number only when the lookup lists and the `isIndividual` and `isCompany` fields of the examples agree |
| Where the examples come from | An `Examples:` section in the doc comment: "The first example is the sample in the tax office's guide." Without one, the page only states the project's rule |
| The code example | `usage()` in `tools/docs/generate.mjs` runs the validator, so there is nothing to write |
| The History section | The `History:` section of the doc comment, one line per change (see the voice rule). A new line is a date and text. `history()` in `tools/docs/generate.mjs` finds the rest from git: the commit that added the line names the pull request, and the first release commit after it is the release, or "Not released yet". That needs a full clone. A shallow clone shows only what is written. `historyProblems()` fails the build when a branch changes the code of a validator and adds no line, or adds a line that states a release. It compares with `origin/main` |
| The link preview (Open Graph tags) and breadcrumb data | `tools/docs/overrides/main.html`. The picture is `docs/images/social-preview.png`, rendered from `tools/docs/social-preview.html` |
| "The calculation is in …" with no explanation | The validator does its own arithmetic, so the generator can't work the sum. Write a `Check digit:` section in the doc comment (see the voice rule), and test it: code the rule from your prose alone and compare it with `validate()` on the examples and on every one-character change of them |
| A wrong "What is checked" row | The row comes from the error classes the source file uses and from running the examples. Fix the validator, not the page |
| The layout | `tools/docs/generate.mjs` |

A new validator or country needs no page written by hand: the generator makes its pages. The doc comment is published text and follows the same voice rule ("Validator doc comments"), so read the result: `npm run docs:generate`, then `docs/reference/countries/<cc>/<number>.md`. Lines after `Check digit:` become the start of the page's Check digit section. Lines after `History:` become the History table. Lines after `Source`, `Sources:` or `More information:` become the source list. Lines indented under a paragraph become a code block, and `- ` starts a list.

A number page with little text needs facts, not filler: who issues the number, who gets it, where to find it and what its parts mean. For a tax number, start with the country's OECD sheet, `https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/<country>-tin.pdf`. Not every country has one.

- Write the facts in your own words and add the sheet to the sources. Don't copy its text.
- Run the validator on each rule you state. When the sheet has a rule that the validator doesn't check, say so on the page.
- When the sheet contradicts the validator, don't write the page around it. That is a bug, and its fix goes in its own `fix(cc/name)` pull request.

## 3. Pick the kind of page

One reader question per page. A fact on the wrong page moves and leaves a link.

| The reader wants to | Kind | Where | Shape |
| --- | --- | --- | --- |
| Learn by doing | Tutorial | `docs/tutorials/` | Numbered steps that always work, one path, no options, ends with "Next" |
| Understand how or why | Concept | `docs/concepts/` | Prose and tables, no steps |
| Get one task done | How-to | `docs/guides/` | Title "How to …", numbered steps, code first, links to reference for fields |
| Look something up | Reference | `docs/reference/` | Complete tables. Describes, never instructs |

- A new export goes on `docs/reference/api.md` under its own `###` heading, and an error class on `errors.md` under `##`. `src/docs.spec.ts` fails without them.
- A new page goes in `nav` in `mkdocs.yml` and on the section's `index.md`.
- A new page starts with front matter that has its own `title: "…"`, 20 to 65 characters, and `description: "…"`, 50 to 160 characters, for search results. The title says what the page is about to someone who sees only that line: "How to validate a VAT number in JavaScript", not "API". The `#` heading and the name in `nav` stay short. `src/docs.spec.ts` checks both. The generator writes the title and description of the generated pages.
- A new export a model would use also goes in `docs/llms.txt`.

## 4. Code

- Fence it `ts`. Each fence is a complete module with its own imports.
- State results as `expression; // => value`. `src/docs.spec.ts` type checks every fence, runs it and compares each value. Never write a result by hand without it.
- Use `BR.cpf` with `390.533.447-05` unless the page is about something else, so pages build on each other.
- Sizes and timings are measured. Say with what.

## 5. Check

```bash
npx vitest run src/docs.spec.ts
npm run docs
npx prettier --check tools/docs docs/javascripts docs/stylesheets src/docs.spec.ts
```

`npm run docs` builds in strict mode: a broken link or anchor fails it. For a change to the layout, look at the page in a browser, in light and dark and at phone width.

Then read each changed paragraph once more against the voice rule: sentence length, formal words, idioms, an "it" with two possible meanings. Fix what you find.

Report the pages changed, the kind of each, and anything that could not be confirmed.
