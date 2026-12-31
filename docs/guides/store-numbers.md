---
title: "How to store and compare ID and tax numbers"
description: "Store ID and tax numbers in compact form, compare numbers that were typed in different ways, and format them again for display."
---

# How to store and compare numbers

## 1. Store the compact form

People type the same number in different ways. Store the `compact` value of a valid result:

```ts
import { stdnum } from 'stdnum';

const { cpf } = stdnum.BR;
const typed = ['390.533.447-05', '390 533 447 05', '39053344705'];

typed.map(value => {
  const result = cpf.validate(value);

  return result.isValid ? result.compact : undefined;
}); // => ['39053344705', '39053344705', '39053344705']
```

Store it as text, not as a number. Leading zeros matter, and some numbers contain letters.

## 2. Store the country and the kind of number too

The compact form can drop the country prefix, so numbers from two countries can look the same:

```ts
import { stdnum } from 'stdnum';

stdnum.AT.uid.compact('ATU13585627'); // => 'U13585627'
stdnum.GB.vat.compact('GB980780684'); // => '980780684'
```

## 3. Format it for display

```ts
import { stdnum } from 'stdnum';

stdnum.BR.cpf.format('39053344705'); // => '390.533.447-05'
```

!!! warning "Validate before formatting"
    `format()` and `compact()` don't check the number. Given a value of the wrong length, some validators return it unchanged, some return a wrong shape and some throw an error.
