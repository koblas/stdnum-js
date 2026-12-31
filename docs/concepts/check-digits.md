---
title: "Check digits explained: Luhn, Verhoeff and ISO 7064"
description: "What a check digit is, how to calculate one by hand, and which typing mistakes it catches. With a worked example for the Brazilian CPF."
---

# Check digits

A check digit is calculated from the other digits of a number. Anyone can repeat the calculation. So most typing mistakes can be caught right away, without looking the number up anywhere.

## A worked example

The Brazilian CPF `390.533.447-05` ends in two check digits, `0` and `5`. The first one covers the first nine digits:

<div class="check-sum" markdown>

| Character | `3` | `9` | `0` | `5` | `3` | `3` | `4` | `4` | `7` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Weight | 10 | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
| Product | 30 | 81 | 0 | 35 | 18 | 15 | 16 | 12 | 14 |

</div>

The products add up to 221. Dividing 221 by 11 leaves a remainder of 1. A remainder of 0 or 1 gives the check digit `0`. Any other remainder is subtracted from 11.

The second one covers the first nine digits and the first check digit:

<div class="check-sum" markdown>

| Character | `3` | `9` | `0` | `5` | `3` | `3` | `4` | `4` | `7` | `0` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Weight | 11 | 10 | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 |
| Product | 33 | 90 | 0 | 40 | 21 | 18 | 20 | 16 | 21 | 0 |

</div>

These add up to 259. Dividing 259 by 11 leaves a remainder of 6, so the check digit is 11 − 6 = `5`.

Change one digit, and in most cases one of the two check digits no longer matches. A few changes are not caught, because the remainders 0 and 1 both give `0`.

Many number pages show a table like this one. Each table is made by running the validator on its own example. The page then says how the remainder becomes the check digit. Where that part was found by trying many numbers and not written by hand, the page says so. "221 mod 11" is the short way to write the remainder of 221 divided by 11.

## The common algorithms

Each country chooses its own weights, but most numbers use one of a few methods.

### Weighted sum

Each digit is multiplied by a weight, and the products are added. The sum is divided, most often by 11 or 10, and the remainder gives the check digit. Dividing by 11 can leave a remainder of 10, which doesn't fit in one digit. Countries handle this in different ways: some write `0`, some write `X` or another letter, and some never issue those numbers.

### Luhn

Every second digit, counted from the right, is doubled. If that gives two digits, they are added together. The total must be a multiple of 10. Luhn catches every single wrong digit. It also catches two neighboring digits typed in the wrong order, except `09` and `90`. Payment cards use it too.

### Verhoeff

Verhoeff uses lookup tables instead of a sum. It catches every single wrong digit, and every pair of neighboring digits typed in the wrong order. India's Aadhaar number uses it.

### ISO 7064 Mod 97, 10

Letters become numbers (`A` is 10, `Z` is 35), the result is read as one long number, and dividing it by 97 must leave a remainder of 1. There are two check digits. Bank account numbers in the IBAN format use it.

### ISO 7064 Mod 11, 10

The calculation keeps a running value that starts at 10. For each digit, it adds the digit and keeps the remainder after dividing by 10, using 10 when that is 0. Then it doubles the value and keeps the remainder after dividing by 11. The check digit is always a digit from 0 to 9, never a letter. German VAT numbers use it.

## What a check digit can't do

A random number passes a one-digit check about one time in ten. A check digit catches mistakes. It doesn't catch made-up numbers, because anyone can calculate a correct one. [What a valid number means](what-valid-means.md) covers what is left to check.
