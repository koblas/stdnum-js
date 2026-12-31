---
title: "How to explain a rejected ID or tax number"
description: "Turn a failed check of an ID or tax number into a clear message. Map each stdnum error to words that help people fix what they typed."
---

# How to explain a rejected number

A failed result has an `error`. Its `name` says which kind of mistake it is.

## 1. Map each error to a message

```ts
import { stdnum } from 'stdnum';

const messages: Record<string, string> = {
  InvalidLength: 'Check that you typed the whole number.',
  InvalidFormat: 'Check for letters or symbols that don’t belong.',
  InvalidChecksum: 'One of the digits looks wrong.',
  InvalidComponent: 'Part of the number is not valid, such as a date.',
};

function explain(value: string): string | undefined {
  const { error } = stdnum.BR.cpf.validate(value);

  return error && (messages[error.name] ?? 'This number is not valid.');
}

explain('390.533.447-05'); // => undefined
explain('390.533.447-0'); // => 'Check that you typed the whole number.'
explain('390.533.447-06'); // => 'One of the digits looks wrong.'
```

Keep the fallback message. It covers any error added in a later version. [Errors](../reference/errors.md) describes each one.

## 2. Show an example next to it

An example of the right shape helps more than the name of the error. [How to show input hints](input-hints.md) has the code.

## 3. Let the person continue

A country can change a rule before this library does. When a wrong rejection would stop someone from finishing a form, show the message as a warning and let the person continue. If the library rejects a number that an office issued, [open an issue](https://github.com/koblas/stdnum-js/issues) with the rule or its source. Don't post the number.
