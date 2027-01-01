---
title: "Validate tax, VAT and ID numbers in JavaScript"
description: "Validate national IDs, tax numbers, VAT numbers and passports in JavaScript and TypeScript. Checks format and check digits offline."
hide:
  - navigation
  - toc
---

<div class="landing" markdown>

<div class="landing-hero" markdown>

<p class="landing-kicker">For JavaScript and TypeScript</p>

# Check a tax number before you send it anywhere. {: .landing-title }

<p class="landing-lead">stdnum validates national IDs, tax numbers, VAT numbers and passports from more than 140 countries. It checks the length, the format and the check digit, and tells you which one is wrong.</p>

[Your first validation](tutorials/first-validation.md){ .md-button .md-button--primary }
[Find a country](reference/countries/index.md){ .md-button }

</div>

```bash
npm install stdnum
```

```ts
import { stdnum } from 'stdnum';

const { cpf } = stdnum.BR;

cpf.validate('390.533.447-05').isValid; // => true
cpf.validate('390.533.447-06').error?.name; // => 'InvalidChecksum'
cpf.format('39053344705'); // => '390.533.447-05'
```

## What it does {: .landing-h2 }

<div class="grid cards" markdown>

-   **Checks the digits, not only the pattern**

    ---

    When a country publishes how its check digit is calculated, the validator calculates it. The number's page shows the sum.

    [Check digits](concepts/check-digits.md)

-   **Says what is wrong**

    ---

    Too short, a letter where a digit belongs, a wrong check digit, an impossible date: each one has its own error.

    [How to explain a rejected number](guides/explain-errors.md)

-   **Names its sources**

    ---

    Each number's page links the law, tax office or other document behind the rule, and says when none is recorded.

    [Where the rules come from](concepts/where-rules-come-from.md)

-   **Runs anywhere, offline**

    ---

    No dependencies and no network calls. One validator adds about 6 KB to a bundle.

    [How to keep the bundle small](guides/bundle-size.md)

</div>

## What it doesn't do {: .landing-h2 }

It can't tell whether a number was issued, or to whom. Only the office that issues the number knows that. [What a valid number means](concepts/what-valid-means.md) explains the difference.

## Find what you need {: .landing-h2 }

| You want to | Go to |
| --- | --- |
| Check a number when the country comes from a form or a database | [How to validate by country code](guides/validate-by-country.md) |
| Check a VAT number | [How to validate a VAT number](guides/validate-vat.md) |
| Check a file of supplier numbers | [How to check a list of supplier numbers](guides/check-a-list.md) |
| Look up a country's numbers and formats | [Countries](reference/countries/index.md) |
| Go straight to one number | [Australia ABN](reference/countries/au/abn.md), [Brazil CPF](reference/countries/br/cpf.md), [France SIREN](reference/countries/fr/siren.md), [Germany VAT number](reference/countries/de/vat.md), [India PAN](reference/countries/in/pan.md), [Mexico RFC](reference/countries/mx/rfc.md), [Spain NIF](reference/countries/es/nif.md), [United Kingdom NINO](reference/countries/gb/nino.md), [United States EIN](reference/countries/us/ein.md) |
| Search every number in one table | [All numbers](reference/numbers.md) |
| Look up a function | [API](reference/api.md) |
| Move from the Python library | [How to move from python-stdnum](guides/from-python-stdnum.md) |
| Add a country or fix a rule | [How to add a validator](guides/add-a-validator.md) |

!!! note "Looking for Python or PHP?"

    stdnum is for JavaScript and TypeScript. For Python, use [python-stdnum](https://arthurdejong.org/python-stdnum/), the library that stdnum started from. For PHP, use [php-stdnum](https://php-stdnum.org).

</div>
