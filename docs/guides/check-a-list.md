---
title: "How to check a CSV file of supplier tax numbers"
description: "Check a file of company tax numbers in JavaScript: sort the rows into valid, not valid and not checked, and say why a row failed."
---

# How to check a list of supplier numbers

Use this guide when you have a file of suppliers or customers, such as a CSV export, with a country and a tax number on each row.

## 1. Read the rows

```ts
const file = `name,country,number
Blue Harbor,BR,16.727.230/0001-97
North Mill,BR,16.727.230/0001-98
Red Kiln,KE,A012345678Z
Low Field,XK,810123456`;

const rows = file
  .split('\n')
  .slice(1)
  .map(line => {
    const [name, country, number] = line.split(',');

    return { name, country, number };
  });

rows.length; // => 4
rows[0]; // => { name: 'Blue Harbor', country: 'BR', number: '16.727.230/0001-97' }
```

!!! note "Use a CSV parser for a file you don't control"
    Splitting on commas breaks when a field has a comma or a quote inside it. A CSV parser handles both.

## 2. Sort each row into one of three results

```ts
import { validateEntity } from 'stdnum';

type Outcome = 'valid' | 'not valid' | 'not checked';

function check(country: string, value: string): Outcome {
  const result = validateEntity(country, value);

  if (!result.checked) return 'not checked';

  return result.isValid ? 'valid' : 'not valid';
}

check('BR', '16.727.230/0001-97'); // => 'valid'
check('BR', '16.727.230/0001-98'); // => 'not valid'
check('KE', 'A012345678Z'); // => 'not valid'
check('XK', '810123456'); // => 'not checked'
```

Keep "not checked" apart from "not valid". The library has no company validator for that country, so it says nothing about the number. [How to validate by country code](validate-by-country.md) explains the `checked` field.

For VAT numbers, call `validateVat` in the same way: see [How to validate a VAT number](validate-vat.md).

## 3. Say why a row is not valid

`validateEntity` doesn't return the reason. Ask each company validator of the country:

```ts
import { entityValidators } from 'stdnum';

function reasons(country: string, value: string): string[] {
  const validators = entityValidators[country.toUpperCase()] ?? [];

  return validators.map(validator => {
    const result = validator.validate(value);
    const name = validator.abbreviation ?? validator.name;

    if (!result.isValid) return `${name}: ${result.error.name}`;
    // A number that only a person can have is not a company number.
    if (result.isIndividual && !result.isCompany) return `${name}: person`;

    return `${name}: valid`;
  });
}

reasons('BR', '16.727.230/0001-98'); // => ['CNPJ: InvalidChecksum']
reasons('KE', 'A012345678Z'); // => ['PIN: person']
```

The Kenyan number has the right shape, but its first letter says that it belongs to a person. [Errors](../reference/errors.md) describes each error name, and [How to explain a rejected number](explain-errors.md) turns one into a message.

## 4. Store the compact form of the valid rows

```ts
import { validateEntity } from 'stdnum';

const value = '16.727.230/0001-97';
const [validator] = validateEntity('BR', value).matchedValidators ?? [];

validator.compact(value); // => '16727230000197'
```

[How to store and compare numbers](store-numbers.md) has the rest.

## 5. Confirm the registration somewhere else

A valid row has a number of the right shape. It can still belong to another company, or to none. To confirm it, use the service of the office that issues the number. [What a valid number means](../concepts/what-valid-means.md) explains the difference.
