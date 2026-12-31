---
title: "What a valid ID, tax or VAT number means"
description: "A valid number has the right shape and its parts agree. It may still never have been issued. What a validator can and cannot tell you."
---

# What a valid number means

There are three separate questions about a number on a form. A validator in this library answers the first two.

| Question | Example of a failure | Answered here |
| --- | --- | --- |
| Does it have the right shape? | Ten digits where eleven are needed | Yes, always |
| Do its parts agree with each other? | A check digit that doesn't match, a birth date of 31 February | Yes, when the rule is known |
| Was it issued, and to this person? | A number that looks right but belongs to nobody | No |

## Shape

Every validator checks the length and which characters may appear where. For some numbers that is all there is: a passport number usually has no public rule beyond its pattern. Their pages say "Not checked: format only". Each number's page has a "What is checked" table that lists the checks its validator makes.

## Parts that must agree

Many numbers carry a [check digit](check-digits.md). Others hold a birth date, a region code or a type of company. A validator checks these when the rule is published, and reports `InvalidChecksum` or `InvalidComponent` when they don't agree.

This is the check that catches typing mistakes. It costs nothing to run and needs no network.

## Issued to someone

Only the office that issues a number knows whether it is in use. For EU VAT numbers that is [VIES](https://ec.europa.eu/taxation_customs/vies/). Other countries run their own services, and many run none.

This library never contacts one. A result of `isValid: true` means the number could have been issued. It is not proof of identity, and it is not proof that a business is registered for VAT.

## Person or company

A valid result has `isIndividual` and `isCompany`. They say who can hold the number:

| Who can hold the number | `isIndividual` | `isCompany` |
| --- | --- | --- |
| Only a person | `true` | `false` |
| Only a company or another organization | `false` | `true` |
| Either one, and the number doesn't show which | `true` | `true` |
| Not known, or the number doesn't say who holds it | `false` | `false` |

The Australian TFN is an example of the third row: people and companies get the same kind of number. A bank account number is an example of the last row.
