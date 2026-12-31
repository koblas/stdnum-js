---
title: "Where the rules for ID and tax numbers come from"
description: "The laws, tax offices and other sources behind the rules in stdnum, and what is recorded when a source could not be read."
---

# Where the rules come from

A validator that rejects a good number is worse than no validator, because it stops a real person from filling in a form. So each rule needs a source. When there is no source for a rule, the validator leaves that rule out and accepts more numbers.

## python-stdnum first

This library started as a TypeScript port of [python-stdnum](https://github.com/arthurdejong/python-stdnum), which is still the default reference. New check digit code is tested against it with thousands of altered numbers, not only a few.

## Official sources win

Rules change, and python-stdnum is sometimes out of date. When a tax office, a law or an [OECD sheet](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/) says something else, the validator follows that. [Differences from python-stdnum](../reference/differences.md) lists each case with its reason and its source.

## What isn't known is written down

Some sources need a login to read, and some countries don't publish how the check digit is calculated. Two things follow:

- The validator accepts the number when the rule is unclear. The Spanish CAE has a control letter, but how it is calculated isn't published, so the letter is not checked.
- The page says so. An entry in the list of differences has a "Not verified" line for anything that could not be confirmed.

The Sources section on a number's page lists what the validator's author used. Where it says "None recorded", the source code names no source.

## The examples

The project's rule is that example numbers are official samples or made-up values that pass the check, never a real person's number. A made-up number can still match a real one by chance.
