---
title: "Glossary of ID and tax number terms"
description: "Short definitions of the terms used on this site, such as check digit, compact form, country code and VAT prefix."
---

# Glossary

**Check digit**
:   A digit or letter calculated from the rest of the number. See [Check digits](check-digits.md).

**Compact form**
:   The number without spaces, dots and dashes, as `compact()` returns it: `39053344705`.

**Country code**
:   The two-letter ISO 3166-1 code, such as `BR`. The library also uses `EU` for numbers that belong to the European Union.

**Entity**
:   A company or other organization. Not a person.

**Formatted form**
:   The number with its usual punctuation, as `format()` returns it: `390.533.447-05`.

**Pattern**
:   The shape of the formatted form, as in the `formats` property. `n` is a digit, `a` is a letter, `c` is a digit or a letter, and any other character stands for itself: `nnn.nnn.nnn-nn`.

**TIN**
:   Taxpayer identification number. The number a tax office uses for a person or a company. Most countries have their own name for it.

**Valid**
:   Has the right shape, and its parts agree. Not the same as issued: see [What a valid number means](what-valid-means.md).

**Validator**
:   The object for one kind of number, such as `stdnum.BR.cpf`. It has `validate()`, `format()` and `compact()`.

**VAT number**
:   The number a business uses for value added tax. In the EU it starts with a country prefix, such as `ATU12345675`.

**VIES**
:   The European Commission's service that says whether an EU VAT number is registered.
