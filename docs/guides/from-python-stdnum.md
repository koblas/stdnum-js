---
title: "How to move from python-stdnum to JavaScript"
description: "How to move code from python-stdnum to JavaScript or TypeScript: the matching imports, the renamed modules and what works differently."
---

# How to move from python-stdnum

## 1. Translate the import

| python-stdnum | stdnum |
| --- | --- |
| `from stdnum.br import cpf` | `import { BR } from 'stdnum'`, then `BR.cpf` |
| `stdnum.is_.kennitala` | `IS.kennitala` |
| `stdnum.in_.pan` | `IN.pan` |
| `stdnum.th.pin` | `TH.idnr` |
| `stdnum.ean` | `import * as ean from 'stdnum/gen/ean'` |

Most other names are the same. [All numbers](../reference/numbers.md) has a filter to find one.

## 2. Change how you read the result

python-stdnum's `validate()` returns the number or raises an exception. Here it returns an object and doesn't raise one for a bad number:

```ts
import { BR } from 'stdnum';

const result = BR.cpf.validate('390.533.447-05');
if (result.isValid) {
  result.compact; // => '39053344705'
}
BR.cpf.validate('390.533.447-06').error?.name; // => 'InvalidChecksum'
```

There is no `is_valid()`: read `validate(value).isValid`.

## 3. Check the numbers you rely on

Some validators give a different answer on purpose, most often because a rule changed. [Differences from python-stdnum](../reference/differences.md) lists them. Run your stored numbers through both libraries before you switch, and look each difference up there.
