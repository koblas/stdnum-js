---
title: "API reference for JavaScript and TypeScript"
description: "Every export of the stdnum library for JavaScript and TypeScript, with its parameters and what it returns."
---

# API

## Validators

A validator is the object for one kind of number, such as `stdnum.BR.cpf`.

| Member | Type | Description |
| --- | --- | --- |
| `name` | `string` | The name in English. |
| `localName` | `string` | The name in the local language. |
| `abbreviation` | `string`, optional | The short name, such as `CPF`. |
| `examples` | `string[]`, optional | Valid numbers in compact form. |
| `formats` | `string[]`, optional | The shapes of the `format()` output: `n` is a digit, `a` a letter A-Z, `c` a digit or a letter, and any other character stands for itself. |
| `validate(value)` | `ValidateReturn` | Checks the number. |
| `compact(value)` | `string` | Removes the separators. Doesn't check the number. |
| `format(value)` | `string` | Adds the usual punctuation. Doesn't check the number. |

For a value of the wrong length, `format()` throws a [`ValidationError`](errors.md#validationerror) in some validators and returns the value unchanged in others.

### `ValidateReturn` {#validatereturn}

A valid number:

| Field | Type | Description |
| --- | --- | --- |
| `isValid` | `true` | |
| `compact` | `string` | The number without separators. |
| `isIndividual` | `boolean` | `true` when the number belongs, or can belong, to a person. |
| `isCompany` | `boolean` | `true` when the number belongs, or can belong, to a company. |

Both are `true` when the number can belong to either. Both are `false` when the validator doesn't say. [What a valid number means](../concepts/what-valid-means.md#person-or-company) explains this.

An invalid number:

| Field | Type | Description |
| --- | --- | --- |
| `isValid` | `false` | |
| `error` | `ValidationError` | One of the [errors](errors.md). |

```ts
import { stdnum } from 'stdnum';

stdnum.BR.cpf.validate('390.533.447-05'); // => { isValid: true, compact: '39053344705', isIndividual: true, isCompany: false }
```

## Exports

### `stdnum`

`Record<string, Record<string, Validator>>`. Every validator, by uppercase country code and then by number: `stdnum.BR.cpf`. Importing it adds the whole library to a bundle.

### Country codes {#country-codes}

Each country is also an export of its own: `import { BR } from 'stdnum'`. [Countries](countries/index.md) lists them.

### Paths {#paths}

`stdnum/<country>` exports a country's validators. `stdnum/<country>/<number>` exports the members of one validator, such as `validate`. The barcode and UPI validators have no country and are only available as `stdnum/gen/ean` and `stdnum/gen/upi`.

### `validatePerson()` {#validateperson}

`validatePerson(country, value)` tries the validators in `personValidators` for a country code. The code can be in upper or lower case. A number that only a company can have is not valid here.

| Field | Type | Description |
| --- | --- | --- |
| `checked` | `boolean` | `false` when the country has no validators. The other fields are then missing. |
| `isValid` | `boolean`, optional | `true` when at least one validator accepts the number for this kind of holder. |
| `matchedValidators` | `Validator[]`, optional | The validators that accept it for this kind of holder. |

### `validateEntity()` {#validateentity}

`validateEntity(country, value)` does the same with `entityValidators`. A number that only a person can have is not valid here.

### `validateVat()` {#validatevat}

`validateVat(country, value)` does the same with `euVat`. [VAT numbers](vat-numbers.md) lists the countries.

### `validatePassport()` {#validatepassport}

`validatePassport(country, value)` checks a passport number. It returns `{ checked: false }` when the country has no passport validator, and otherwise `checked: true` with the fields of [`ValidateReturn`](#validatereturn). [Passports](passports.md) lists the countries.

### `formatPassport()` {#formatpassport}

`formatPassport(country, value)` calls `format()` of the country's passport validator. It returns the value unchanged when there is none.

### `compactPassport()` {#compactpassport}

`compactPassport(country, value)` calls `compact()` in the same way.

### `personValidators`

`Record<string, Validator[]>`. The validators `validatePerson()` uses, by country code.

### `entityValidators`

`Record<string, Validator[]>`. The validators `validateEntity()` uses, by country code.

### `euVat`

`Record<string, Validator[]>`. The validators `validateVat()` uses, by country code. It has some countries outside the EU, such as Switzerland.
