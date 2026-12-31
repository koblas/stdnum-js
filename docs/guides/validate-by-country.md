---
description: "Validate a personal or company number in JavaScript when the country comes from a form or a database, with one function for all countries."
---

# How to validate by country code

Use this guide when the country comes from a form or a database, so you don't know it when you write the code.

## 1. Pick the function

| The number belongs to | Call |
| --- | --- |
| A person | `validatePerson` |
| A company | `validateEntity` |
| A business, for VAT | `validateVat`, see [How to validate a VAT number](validate-vat.md) |

## 2. Call it and read `checked` first

```ts
import { validatePerson } from 'stdnum';

const result = validatePerson('BR', '390.533.447-05');
result.checked; // => true
result.isValid; // => true
result.matchedValidators?.map(v => v.abbreviation); // => ['CPF']
```

`checked` is `false` when the library has no validator for that country. `isValid` is then missing. Code that tests only `isValid` rejects every country the library doesn't cover, so test `checked` too:

```ts
import { validatePerson } from 'stdnum';

function acceptable(country: string, value: string): boolean {
  const result = validatePerson(country, value);

  return !result.checked || result.isValid === true;
}

acceptable('ZZ', 'anything'); // => true
acceptable('BR', '390.533.447-06'); // => false
```

## 3. Get the details

These functions don't return the compact number or an error. Call a matched validator to get them:

```ts
import { validateEntity } from 'stdnum';

const value = '16.727.230/0001-97';
const [validator] = validateEntity('BR', value).matchedValidators ?? [];
validator.compact(value); // => '16727230000197'
```

A number can match more than one validator in a country. `matchedValidators` has all of them.
