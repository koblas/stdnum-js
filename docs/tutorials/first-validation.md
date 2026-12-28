# Your first validation

You install stdnum, check a Brazilian tax number, and read why a mistyped one is rejected. It takes five minutes. You need Node.js 22.18 or later, which runs TypeScript files directly.

## 1. Install

```bash
npm install stdnum
```

## 2. Validate a number

Create `check.mts`:

```ts
import { stdnum } from 'stdnum';

const result = stdnum.BR.cpf.validate('390.533.447-05');
console.log(result);
result.isValid; // => true
```

Run it:

```bash
node check.mts
```

It prints the result:

```text
{
  isValid: true,
  compact: '39053344705',
  isIndividual: true,
  isCompany: false
}
```

`BR` is the country code and `cpf` is the number. `compact` is the number without its punctuation.

## 3. Mistype it

Change the last digit from `5` to `6`:

```ts
import { stdnum } from 'stdnum';

const result = stdnum.BR.cpf.validate('390.533.447-06');
result.isValid; // => false
result.error?.name; // => 'InvalidChecksum'
```

The number still has 11 digits. It fails because the last two digits are calculated from the first nine, and they no longer match.

## 4. Drop a digit

```ts
import { stdnum } from 'stdnum';

const result = stdnum.BR.cpf.validate('390.533.447-0');
result.error?.name; // => 'InvalidLength'
result.error?.message; // => 'The number has an invalid length.'
```

A different mistake gives a different error, so your form can say what went wrong.

## 5. Print it the usual way

```ts
import { stdnum } from 'stdnum';

stdnum.BR.cpf.format('39053344705'); // => '390.533.447-05'
```

## Next

- [Countries](../reference/countries/index.md) lists the numbers of each country.
- [How to validate by country code](../guides/validate-by-country.md) is for when you only know the country at run time.
- [What a valid number means](../concepts/what-valid-means.md) explains what this check can't tell you.
