# What a valid number means

There are three separate questions about a number on a form. A validator in this library answers the first two.

| Question | Example of a failure | Answered here |
| --- | --- | --- |
| Does it have the right shape? | Ten digits where eleven are needed | Yes, always |
| Do its parts agree with each other? | A check digit that doesn't match, a birth date of 31 February | Yes, when the rule is known |
| Was it issued, and to this person? | A well-formed number nobody holds | No |

## Shape

Every validator checks the length and which characters may appear where. For some numbers that is all there is: a passport number usually has no public rule beyond its pattern. The pages of these numbers mark them as "Not checked: format only".

## Parts that must agree

Many numbers carry a [check digit](check-digits.md). Others hold a birth date, a region code or a type of company. A validator checks these when the rule is published, and reports `InvalidChecksum` or `InvalidComponent` when they don't fit.

This is the check that catches typing mistakes. It costs nothing to run and needs no network.

## Issued to someone

Only the authority that issues a number knows whether it is in use. For EU VAT numbers that is [VIES](https://ec.europa.eu/taxation_customs/vies/). Other countries run their own services, and many run none.

This library never contacts one. A result of `isValid: true` means the number could be real. It is not proof of identity, and it is not proof that a business is registered for VAT.

## Person or company

A valid result has `isIndividual` and `isCompany`. Each is `true` only when the number itself shows it. Some numbers are given to both and don't say which, so both can be `false`: that means "not known", not "neither".
