---
title: "Reference: API, errors and number formats by country"
description: "Reference pages for stdnum: the API, the errors, and tables of the ID, tax, VAT and passport numbers it validates by country."
---

# Reference

- [API](api.md): every export and what it returns.
- [Errors](errors.md): the reasons a number is rejected.
- [Countries](countries/index.md): an overview of each country, and a page for each number with its format, examples and sources.
- [All numbers](numbers.md): every validator in one table.
- [VAT numbers](vat-numbers.md): the countries `validateVat()` covers.
- [Passports](passports.md): the countries `validatePassport()` covers.
- [Differences from python-stdnum](differences.md): the validators that give a different answer on purpose.

The country pages, the number pages and the tables are generated from the code on the `main` branch. They can include a number that is not in a release yet. To see what each release has, read the [changelog](https://github.com/koblas/stdnum-js/blob/main/CHANGELOG.md).
