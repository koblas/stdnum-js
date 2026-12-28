# Check digits

A check digit is calculated from the other digits of a number. Anyone can repeat the calculation, so a mistyped number usually gives itself away without a lookup.

## A worked example

The Brazilian CPF `390.533.447-05` ends in two check digits, `0` and `5`. The first one covers the first nine digits:

<div class="check-sum" markdown>

| Character | `3` | `9` | `0` | `5` | `3` | `3` | `4` | `4` | `7` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Weight | 10 | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
| Product | 30 | 81 | 0 | 35 | 18 | 15 | 16 | 12 | 14 |

</div>

The products add up to 221, and 221 mod 11 is 1. A remainder of 0 or 1 gives the check digit `0`. Any other remainder is taken away from 11.

The second one covers the first nine digits and the first check digit:

<div class="check-sum" markdown>

| Character | `3` | `9` | `0` | `5` | `3` | `3` | `4` | `4` | `7` | `0` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Weight | 11 | 10 | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
| Product | 33 | 90 | 0 | 40 | 21 | 18 | 20 | 16 | 21 | 0 |

</div>

These add up to 259, and 259 mod 11 is 6. The check digit is 11 − 6 = `5`.

Change any single digit and one of the two no longer matches.

The country pages show this table for each number that uses a weighted sum. They are made by running the validator on its own example.

## The common algorithms

Countries choose their own weights, but most numbers use one of a few methods.

### Weighted sum

Each digit is multiplied by a weight, the products are added, and the remainder after division gives the check digit. The modulus is most often 11 or 10. With 11 the remainder can be 10, which doesn't fit in one digit. Each country has its own answer: some write `0`, some write `X` or another letter, and some never issue those numbers.

### Luhn

Every second digit, counted from the right, is doubled. If that gives two digits, they are added together. The total must be a multiple of 10. Luhn catches every single wrong digit and nearly every swap of two neighbors: it misses `09` and `90`. It is also used on payment cards.

### Verhoeff

Verhoeff uses lookup tables instead of a sum. It catches every single wrong digit and every swap of two neighbors. India's Aadhaar number uses it.

### ISO 7064 Mod 97, 10

Letters become numbers (`A` is 10, `Z` is 35), the result is read as one long number, and it must leave 1 when divided by 97. There are two check digits. Bank account numbers in the IBAN format use it.

### ISO 7064 Mod 11, 10

The digits are folded in one at a time, starting from 10: add the digit, take the remainder by 10 (a remainder of 0 becomes 10), double it, take the remainder by 11. It gives one check digit that is always 0 to 9. German VAT numbers use it.

## What a check digit can't do

One number in ten passes a one-digit check by chance. A check digit catches mistakes, not made-up numbers: anyone can calculate a correct one. [What a valid number means](what-valid-means.md) covers what is left to check.
