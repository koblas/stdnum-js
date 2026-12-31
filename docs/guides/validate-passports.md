---
title: "How to validate a passport number in JavaScript"
description: "Check the format of a passport number in JavaScript or TypeScript with validatePassport, by country code."
---

# How to validate a passport number

## 1. Call `validatePassport`

```ts
import { validatePassport } from 'stdnum';

const result = validatePassport('BR', 'FA123456');
result.checked; // => true
result.checked && result.isValid; // => true
```

[Passports](../reference/passports.md) lists the countries it covers.

## 2. Accept countries without a validator

```ts
import { validatePassport } from 'stdnum';

validatePassport('XK', 'AB123456'); // => { checked: false }
```

The library has no rule for these countries. Store the value as the person typed it.

## 3. Don't promise more than a format check

Most countries publish no check digit for the passport number, so a wrong digit often passes. The last column of [Passports](../reference/passports.md) shows which numbers have their check digit checked. The two lines of machine-readable text at the bottom of a passport's photo page have their own check digits. This library doesn't read those lines.

## 4. Expect old and new formats

Countries change their format while older passports are still in use. The validators accept both: a US passport number is nine digits, or one letter and eight digits.

```ts
import { validatePassport } from 'stdnum';

const accepted = ['123456789', 'A12345678'].map(value => {
  const result = validatePassport('US', value);

  return result.checked && result.isValid;
});
accepted; // => [true, true]
```
