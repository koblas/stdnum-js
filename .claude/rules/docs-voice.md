---
paths:
  - "docs/**"
  - "src/*/*.ts"
---

# Documentation voice

Applies to every page of the documentation site, and to the comment at the top of each `src/<cc>/<name>.ts`, which is published as that number's description. Which kind of page a sentence belongs on, and the checks, are in the `/docs` skill; this file is how the sentence reads once it is there. Model pages: `docs/guides/validate-vat.md`, `docs/concepts/what-valid-means.md`.

## Reading level

Write for a 10th-grade reader. Many readers are not programmers, and many read English as a second language or through a translator. To check a paragraph:

- Most sentences have under 20 words. None has more than 30.
- A common word beats a formal one: "has" not "consists of" or "comprises", "use" not "utilize", "about" not "approximately", "office" not "authority" when either is right.
- A term the reader may not know is explained the first time, or is in the glossary: "modulus", "MRZ", "legal entity".
- Read it aloud. If you need a second breath, split the sentence.

The reading level limits the words, not the facts. Never drop a number, a range or a caveat to make a sentence shorter.

## Register follows the kind of page

- Tutorial: second person, present tense, one path. "You install stdnum."
- How-to: imperative. Step headings are commands ("## 2. Pass the country code, not the VAT prefix").
- Concept: third person, about numbers and the library. No steps.
- Reference: "X does Y". Never "you should" or "set X to".

## Sentences

- Plain words and short sentences. A reader who isn't a programmer, or whose first language isn't English, can follow a concept page.
- No idioms or figures of speech ("gives itself away", "a handful", "stays loose"). They are hard for a reader who uses a translator.
- Say the arithmetic in words the first time: "dividing 221 by 11 leaves a remainder of 1", not only "221 mod 11 is 1".
- One idea per sentence. Split a sentence that needs a colon and a comma to hold together.
- Lead with the fact or the action; the condition follows.
- Present tense and active voice. No "will" for normal behavior. "The office issues the number", not "the number is issued by the office", when the actor is known.
- A pronoun points at the noun just before it. When "it" or "this" could mean two things, repeat the noun.
- No filler: "simply", "just", "easily", "of course", "note that", "please". No "we" or "our".
- No marketing adjectives ("powerful", "robust"). Say what it does.
- Exact counts and sizes, measured, with what they were measured on. Leave out a count that changes with every release.

## Words

- `docs/concepts/glossary.md` is the vocabulary. A new term gets an entry in the same change.
- "Valid" means the shape is right and the parts agree. Never write "real", "registered" or "exists" for it: only the issuing authority knows that.
- "Check digit" in prose. "Checksum" only in `InvalidChecksum`.
- "Number", not "ID" or "identifier", unless it is part of a name.
- "Country code" (`GR`) and "VAT prefix" (`EL`) are different things.
- US spelling: organization, behavior.
- Code, field names, error names and example numbers are in backticks.

## Facts about a country

- Never state a country's rule from memory. It comes from the validator, its doc comment or a source you opened.
- Say what isn't known: "the method is not published", "could not be confirmed".
- Never use a real person's number, even one from a public list.

## Validator doc comments

The opening comment of a validator is prose for the site, not notes for the next programmer.

- First line: `ABBR (Local name, English description).`
- Then what the number is for, who gets it, its length and parts, and whether it has a check digit. Only what a source or the code supports.
- No history of the code or of the research in the description: not "the previous regex", "the project's guess", "no Purview SIT exists". When a format is unconfirmed, say "No official source for this format was found." What changed, and when, goes under `History:` only.
- A paragraph is separated by a blank line. Lines indented two spaces or more become a code block: use that for layouts and tables of prefixes, never for prose. Lines starting with `- ` are a list.
- How the check digit is calculated goes under a `Check digit:` line, before the sources. A reader must be able to do the sum by hand from it: which characters, each weight, the divisor, how the remainder becomes the check digit, and every special case. It describes what the code does, and it is tested against the code before it is committed.
- Where the example numbers come from goes under an `Examples:` line: an official sample and the document it is in, or "made up". Only say what you checked.
- Changes go under a `History:` line, before the sources, newest first. One line for each change to what the validator accepts or returns: `- 2026-12-30: Accept charity and other program accounts.` Start with a verb, as in a pull request title: "Accept", "Reject", "Check", "Correct". Say what changed for a person who types a number, not what changed in the code. A new line has only the date and the text. Never write its release or its pull request: neither is known when the line is written, and the site finds both from git. The old lines carry theirs, because they were written after the fact: `- 2023-07-30, 1.9.11 (f7f91c1): Added.`
- Sources go under a `Sources:` line, one URL per line, official ones first.
- Rewording must not change a fact. Keep every number, range, date and name.

## Admonitions and links

- Every admonition has a title that states the point. `warning` when a mistake gives a wrong result, `note` for a precondition. No `tip` or `info`.
- Link text is the target page's title or what the reader gets there, never "here".
- A how-to links the reference page for a field instead of describing it.
