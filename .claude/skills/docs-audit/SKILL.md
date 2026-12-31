---
name: docs-audit
description: Read-only audit of the stdnum documentation site - pages of mixed kinds, exports and behavior with no entry, stale numbers, doc comments that read badly once published, validators with no source, search results and loading speed, and voice. Reports findings and changes nothing.
argument-hint: "[tutorials | concepts | guides | reference | countries | a page path | all]"
disable-model-invocation: true
---

# Audit the documentation

Audit this scope: $ARGUMENTS (default: all). Don't edit, format or commit anything. `npm run docs:generate` is fine: its output is not committed.

Read `.claude/skills/docs/SKILL.md` and `.claude/rules/docs-voice.md` first.

## 1. Mixed kinds

Classify each section of each page:

- A tutorial with options, or explanation a step doesn't need.
- A how-to that explains why at length, repeats a field table, or isn't titled "How to …".
- A concept page with numbered steps.
- A reference page that instructs.

## 2. Coverage

- Every export of `src/index.ts` and every field of `src/types.ts` is on `docs/reference/api.md` with the right type and meaning. The spec only checks that the name is there.
- Behavior a user meets with no guide: read the last ten entries of `CHANGELOG.md`.
- `README.md` and `docs/llms.txt` agree with the site.

## 3. Country and number pages

Generate them, then sample the numbers of at least ten countries and any in scope:

- Prose cut in the wrong place, a list run together, a heading with no text.
- A description that contradicts the examples or the check digit row.
- A `name` or `localName` that is misspelled, or still a placeholder from `bin/tmpl`. List them all, not a sample: a typo is easy to see among the words that only one or two names use.
- `node tools/docs/generate.mjs out/docs-lib --list-unsourced`: validators whose comment names no source. Report the count, and the ones for tax or VAT numbers first.

## 4. Stale facts

Bundle sizes, version numbers, "more than N countries", dates, and links that no longer load. Measure or open each one.

## 5. Search and speed

Build the site with `npm run docs`, then look at `out/site`:

- Pages with under 100 words in `<article>`. Report the count, and list the tax and VAT numbers first: an OECD sheet may have the facts. Most passport pages are short because little is published about them.
- Titles and descriptions that don't say what the page is about. The build and `src/docs.spec.ts` already check length and repeats.
- Lighthouse, on the home page, a guide, a number page and `reference/numbers/`: `npx lighthouse <url> --only-categories=performance,seo,accessibility`. Run it from a scratch folder on a local server that compresses its files. Run each page at least twice, one at a time, because the speed score varies. Main content (LCP) should appear within 2.5 seconds. Report anything that a page loads from another site.

## 6. Voice

Check each page, and the doc comments of the sampled validators, against `.claude/rules/docs-voice.md`. Most important: "valid" used to mean registered or real, and a country rule stated without a source. Then reading level: sentences over 30 words, formal words with a plain equal, idioms, terms used before they are explained, and a doc comment that talks about the code's history instead of the number.

## Report

Group by the sections above, wrong facts first. One line each: `path:line: what is wrong; what to do`. End with a count per section.
