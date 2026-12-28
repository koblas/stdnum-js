# How to validate a VAT number

## 1. Call `validateVat`

```ts
import { validateVat } from 'stdnum';

validateVat('DE', 'DE136695976').isValid; // => true
validateVat('DE', '136695976').isValid; // => true
validateVat('DE', 'DE136695978').isValid; // => false
```

[VAT numbers](../reference/vat-numbers.md) lists the countries it covers.

## 2. Pass the country code, not the VAT prefix

The two are the same except in Greece, where numbers start with `EL` and the country code is `GR`:

```ts
import { validateVat } from 'stdnum';

validateVat('GR', 'EL094259216').isValid; // => true
validateVat('EL', 'EL094259216').checked; // => false
```

## 3. Handle countries outside the table

The table holds the EU and some other countries. The United Kingdom is not in it. Call that validator directly:

```ts
import { validateVat, GB } from 'stdnum';

validateVat('GB', 'GB980780684').checked; // => false
GB.vat.validate('GB980780684').isValid; // => true
```

## 4. Confirm the registration

A valid result means the number is well formed. To find out whether it is registered, send it to [VIES](https://ec.europa.eu/taxation_customs/vies/) for EU numbers, or to the national service. Run this check first: it saves a network call for every typing mistake.
