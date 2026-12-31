---
title: "How to add a validator for a country or a number"
description: "How to add a new country or number to stdnum: find a source for the rule, create the files, write the check and test it."
---

# How to add a validator

You need a clone of the [repository](https://github.com/koblas/stdnum-js) and Node.js 22 or later.

## 1. Find a source for the rule

Look for the tax office, the law or an [OECD sheet](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/). A blog that doesn't state the format isn't a source.

## 2. Create the files

```bash
python3 bin/create-validator.py xx/tin
```

Replace `xx` with the country code and `tin` with the short name of the number, both in lower case. The script writes `src/xx/tin.ts` and `src/xx/tin.spec.ts`, and adds the validator to `src/xx/index.ts`. It stops when the file is already there.

## 3. Write the rule

- Start the file with a comment that explains the number and lists the sources. It becomes the text of the number's page, so write it for a reader of the site: see [How to write documentation](write-documentation.md).
- If the number has a check digit, explain the calculation under a `Check digit:` line in that comment, so that a reader can do it by hand.
- Fill in `name`, `localName`, `abbreviation`, `examples` and `formats`.
- Say where the examples come from under an `Examples:` line in the comment: an official sample and the document it is in, or "made up".
- Keep the `History:` section in the comment. A new validator starts with one line, `- 2026-12-30: Added.`, with today's date. Each later change to what the validator accepts or returns adds a line at the top, such as `- 2027-01-15: Accept numbers that start with 9.` Write only the date and the change. The site adds the pull request and the release, which it finds from git. The build of the site fails when the code changes and no line is added.
- Never use a real person's number, in an example or in a test.

## 4. Write the tests

Cover a valid number, a wrong length, a wrong check digit, and a number whose check digit is 0. Most bugs are in that last case.

If python-stdnum has the same number, run both on many altered numbers and compare the answers. When they differ on purpose, add an entry to `DIFFERENCES.md`.

## 5. Register it

Set `isIndividual` and `isCompany` to show who can hold the number. [Person or company](../concepts/what-valid-means.md#person-or-company) has the four cases. When the number shows the holder, for example with its first digit, the fields must follow it.

Then add the validator to the lists in `src/index.ts`. `personValidators` is for numbers that people have, and `entityValidators` is for numbers that companies have. A number that both can have goes in both lists.

- Add general identity, tax, social insurance and company registration numbers.
- Leave out passports, bank accounts, postal codes and numbers with a single purpose, such as a health number.
- Leave out a number without a check digit when it has the same shape as a number in the list that has one. With both in the list, the check digit no longer rejects anything. The German `stnr` is an example: it has 11 digits, like `idnr`.

A new country also goes in three more places in `src/index.ts` (the import, the named export and the `stdnum` object) and in the `exports` map of `package.json`. The tests fail when one is missing.

## 6. Run the checks

```bash
npm test
```

```bash
npm run lint
```

The site builds the number's page for you. [How to write documentation](write-documentation.md) shows how to preview it.
