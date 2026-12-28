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

Store the value as the person typed it. There is nothing to check it against.

## 3. Don't promise more than a format check

Most countries publish no check digit for the passport number, so a wrong digit often passes. The table's last column shows which ones are verified. The check digits in the lines at the bottom of a passport's photo page are separate, and this library doesn't read them.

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
