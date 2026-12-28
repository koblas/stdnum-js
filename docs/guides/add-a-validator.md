# How to add a validator

You need a clone of the [repository](https://github.com/koblas/stdnum-js) and Node.js 22 or later.

## 1. Find a source for the rule

Look for the tax authority, the law or an [OECD sheet](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/). A blog that doesn't state the format isn't a source.

## 2. Create the files

```bash
python3 bin/create-validator.py br/cpf
```

This writes `src/br/cpf.ts` and `src/br/cpf.spec.ts`, and adds the validator to `src/br/index.ts`.

## 3. Write the rule

- Start the file with a comment that explains the number and lists the sources. It becomes the text of the number's page.
- Fill in `name`, `localName`, `abbreviation`, `examples` and `formats`.
- Never use a real person's number, in an example or in a test.

## 4. Write the tests

Cover a valid number, the wrong length, a wrong check digit, and the case where the check digit is 0: that is where most mistakes are.

If python-stdnum has the same number, compare the two over many changed digits. When the answers differ on purpose, add an entry to `DIFFERENCES.md`.

## 5. Register it

Add the validator to `personValidators` or `entityValidators` in `src/index.ts` when it identifies a person or a company.

A new country also goes in three more places in `src/index.ts` (the import, the named export and the `stdnum` object) and in the `exports` map of `package.json`. The tests fail when one is missing.

## 6. Run the checks

```bash
npm test
```

```bash
npm run lint
```

The number gets its page on this site on its own. [How to write documentation](write-documentation.md) shows how to preview it.
