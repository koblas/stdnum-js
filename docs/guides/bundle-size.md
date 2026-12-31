---
description: "Measured sizes for each way to import stdnum, and how to add only the ID and tax number validators that your page needs."
---

# How to keep the bundle small

The whole library is about 400 KB minified. Import only the parts your page needs.

| Import | Minified | Gzipped |
| --- | --- | --- |
| `import { stdnum } from 'stdnum'` | 428 KB | 98 KB |
| `import { validateEntity } from 'stdnum'` | 139 KB | 31 KB |
| `import { validateVat } from 'stdnum'` | 44 KB | 11 KB |
| `import { BR } from 'stdnum'` | 7.6 KB | 2.6 KB |
| `import { validate } from 'stdnum/br/cpf'` | 5.5 KB | 2.0 KB |

Measured with version 1.19.0 and esbuild. Other bundlers give other sizes. Rolldown removes less unused code: with it, `validateVat` is 178 KB.

## You know the country

Import the country, or the one validator:

=== "Country"

    ```ts
    import { BR } from 'stdnum';

    BR.cpf.validate('390.533.447-05').isValid; // => true
    ```

=== "One validator"

    ```ts
    import { validate } from 'stdnum/br/cpf';

    validate('390.533.447-05').isValid; // => true
    ```

The path is `stdnum/<country>/<number>`, and the page of each number shows it. `stdnum/br` gives all of a country's validators.

## You support a few countries

Build your own table:

```ts
import { BR, GB, type Validator } from 'stdnum';

const taxNumbers: Record<string, Validator> = { BR: BR.cpf, GB: GB.utr };

taxNumbers.BR.validate('390.533.447-05').isValid; // => true
```

## You need every country

Validate on the server, or load the library when the form opens:

```ts
async function validateEntity(country: string, value: string) {
  const library = await import('stdnum');

  return library.validateEntity(country, value);
}

typeof validateEntity; // => 'function'
```
