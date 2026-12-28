# Where the rules come from

A validator that rejects a real number is worse than no validator: it stops a real person from filling in a form. So each rule needs a source, and a rule without one stays loose.

## python-stdnum first

This library started as a TypeScript port of [python-stdnum](https://github.com/arthurdejong/python-stdnum), which is still the default reference. New check digit code is compared with it over many changed numbers, not a handful.

## Official sources win

Rules change, and python-stdnum is sometimes behind. When a tax authority, a law or an [OECD sheet](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/) says something else, the validator follows that. [Differences from python-stdnum](../reference/differences.md) lists each case with its reason and its source.

## What isn't known is written down

Some sources are behind a login, and some check digit methods are not published. Two things follow:

- The validator accepts the number when the rule is unclear. The Spanish CAE has a control letter, but its method is not public, so the letter is not checked.
- The page says so. An entry in the list of differences has a "Not verified" line for anything that could not be confirmed.

The Sources section on a number's page lists what the validator's author used. Where it says "None recorded", the source code names no source.

## The examples

The project's rule is that example numbers are official samples or made-up values that pass the check, never a real person's number. A made-up number can still match a real one by chance.
