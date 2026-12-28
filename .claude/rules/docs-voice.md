---
paths:
  - "docs/**"
---

# Documentation voice

Applies to every page of the documentation site. Which kind of page a sentence belongs on, and the checks, are in the `/docs` skill; this file is how the sentence reads once it is there. Model pages: `docs/guides/validate-vat.md`, `docs/concepts/what-valid-means.md`.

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
- Present tense. No "will" for normal behavior.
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

## Admonitions and links

- Every admonition has a title that states the point. `warning` when a mistake gives a wrong result, `note` for a precondition. No `tip` or `info`.
- Link text is the target page's title or what the reader gets there, never "here".
- A how-to links the reference page for a field instead of describing it.
