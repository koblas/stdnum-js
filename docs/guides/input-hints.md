---
title: "How to show input hints for ID and tax number fields"
description: "Show people what to type in an ID or tax number field. Use the examples and patterns that come with each stdnum validator."
---

# How to show input hints

Every validator comes with example numbers and the pattern of its formatted output. Use them to show people what to type.

## Label and placeholder

```ts
import { stdnum } from 'stdnum';

const { abbreviation, localName, examples, format } = stdnum.BR.cpf;
const example = format(examples?.[0] ?? '');

`${localName} (${abbreviation})`; // => 'Cadastro de Pessoas Físicas (CPF)'
`e.g. ${example}`; // => 'e.g. 390.533.447-05'
```

## Input mask

`formats` has one pattern for each shape: `n` is a digit, `a` a letter, `c` a digit or a letter. Anything else stands for itself. Most mask libraries use other symbols, so translate them:

```ts
import { stdnum } from 'stdnum';

const symbols: Record<string, string> = { n: '9', a: 'a', c: '*' };
const mask = (stdnum.BR.cpf.formats ?? []).map(pattern =>
  [...pattern].map(c => symbols[c] ?? c).join(''),
);
mask; // => ['999.999.999-99']
```

!!! warning "Don't block typing on the mask alone"
    Some numbers come in several shapes, so use a mask only when `formats` has one pattern. The pattern describes what `format()` returns. `validate()` also accepts the number without punctuation, so don't reject input only because it doesn't fit the mask.
