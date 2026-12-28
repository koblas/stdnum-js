# stdnum

[![npm](https://img.shields.io/npm/v/stdnum)](https://www.npmjs.com/package/stdnum)
![Build](https://github.com/koblas/stdnum-js/actions/workflows/pull_request.yaml/badge.svg)

Validate national IDs, tax numbers, VAT numbers and passports from more than 140 countries, in JavaScript and TypeScript. The library checks the length, the format and the check digit. It has no dependencies and makes no network calls.

**Read the documentation: <https://koblas.github.io/stdnum-js/>**

## Install

```bash
npm install stdnum
```

## Use

```ts
import { stdnum } from 'stdnum';

const { cpf } = stdnum.BR;

cpf.validate('390.533.447-05').isValid; // => true
cpf.validate('390.533.447-06').error?.name; // => 'InvalidChecksum'
cpf.format('39053344705'); // => '390.533.447-05'
```

A valid number has the right shape and its parts agree. That doesn't mean it was ever issued to anyone. See [What a valid number means](https://koblas.github.io/stdnum-js/concepts/what-valid-means/).

## Documentation

- [Your first validation](https://koblas.github.io/stdnum-js/tutorials/first-validation/)
- [Countries and their numbers](https://koblas.github.io/stdnum-js/reference/countries/)
- [Guides](https://koblas.github.io/stdnum-js/guides/): validate by country code, VAT numbers, passports, error messages, bundle size
- [API](https://koblas.github.io/stdnum-js/reference/api/)

## Contributing

Is a country missing? Does the library reject a number you know is good? [Open an issue](https://github.com/koblas/stdnum-js/issues) with a link to the official rule. Don't post anyone's real number. To write the code yourself, see [How to add a validator](https://koblas.github.io/stdnum-js/guides/add-a-validator/).

## Credits

[python-stdnum](https://arthurdejong.org/python-stdnum/) inspired this library and is the source of many of its check digit algorithms.

[MIT License](https://github.com/koblas/stdnum-js/blob/main/LICENSE.md)
