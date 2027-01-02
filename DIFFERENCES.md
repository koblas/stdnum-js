# Differences from python-stdnum

This library started as a port of [python-stdnum](https://github.com/arthurdejong/python-stdnum), and most validators still give the same answers. This page lists the ones that differ on purpose, with the reason and the source.

If a number gives different results in the two libraries and the reason isn't here, please [open an issue](https://github.com/koblas/stdnum-js/issues): it may be a bug.

Results were compared with python-stdnum 2.2. Validators that python-stdnum doesn't have are not listed.

## Adding an entry

Add or change the entry in the same pull request as the code. Keep entries in alphabetical order and use this shape:

```markdown
### `cc/name`: the rule in a few words

- **Here:** what this library does.
- **python-stdnum:** what it does instead.
- **Why:** the reason, with the date a rule changed if there is one.
- **Source:** links, official ones first. If there is none, say so.
- **Not verified:** what could not be checked. Leave this out if there is nothing.
- **Details:** the pull request or issue. Optional.
```

Never use a real person's number as an example. `src/differences.spec.ts` checks the names, the order and the required lines.

## Rules shared by several validators

### Birth dates in the future are rejected

Applies to `cn/ric`, `cu/ni`, `cz/rc`, `ee/ik`, `fi/hetu`, `kr/rrn`, `lt/asmens`, `lv/pvn`, `pl/pesel`, `ro/cnp`, `se/personnummer` and `si/emso`.

- **Here:** a number whose birth date is after today is rejected. The check uses the current time, with no margin for time zones.
- **python-stdnum:** checks only that the date exists.
- **Why:** nobody can hold such a number yet.
- **Source:** none. It follows from what the field means.
- **Details:** [#230](https://github.com/koblas/stdnum-js/pull/230)

### Check digits 00, 01 and 99 are rejected in IBANs and creditor identifiers

Applies to `be/iban`, `es/iban`, `eu/at_02`, `me/iban` and `no/iban`.

- **Here:** the check digits must equal 98 minus the remainder, so they are always 02 to 98. For `me/iban` this also goes for the national check digits.
- **python-stdnum:** tests whether the remainder is 1, which also accepts 00, 01 and 99. It also accepts a letter in the place of a check digit.
- **Why:** the formula can't produce those values.
- **Source:** ISO 7064 Mod 97, 10. Apache Commons Validator [rejects the same three values](https://github.com/apache/commons-validator/blob/master/src/main/java/org/apache/commons/validator/routines/checkdigit/IBANCheckDigit.java).
- **Not verified:** the text of ISO 7064 and ISO 13616 could not be opened.

## By validator

### `al/nipt`: the date and the check letter are verified

- **Here:** characters 3-4 must give a real month, read either as a month of birth or as a business registration month, and the check letter must match. Remainder 0 can be `A` as well as `W`, and the older weights 2 to 9 are accepted for personal numbers.
- **python-stdnum:** checks only the length and the format.
- **Why:** the decisions below define both the date and the check letter.
- **Source:** Council of Ministers [Decision 827 of 2003](https://qbz.gov.al/eli/vendim/2003/12/11/827), amended by [Decision 219 of 2019](https://qbz.gov.al/eli/vendim/2019/04/17/219), and the [OECD sheet](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Albania-TIN.pdf) for business months.
- **Not verified:** the text of these sources could not be opened. The rule rests on the description in #289 and on the 87 numbers in python-stdnum's tests, which all pass. The remainder 0 exception comes only from 4 of those numbers. The OECD sheet's example, as given in #289, fails the check letter.
- **Details:** [#289](https://github.com/koblas/stdnum-js/pull/289)

### `at/businessid`: the letter can be upper or lower case

- **Here:** `FN 122119m` and `FN 122119M` are both valid, and the compact form is upper case.
- **python-stdnum:** accepts only the lower case letter.
- **Why:** this library converts all input to upper case.
- **Source:** none. This is about how input is handled, not about the number.

### `at/postleitzahl`: any code from 1000 to 9999 is accepted

- **Here:** the code must have 4 digits and can't start with 0. Whether it is in use isn't checked, and spaces inside the code are ignored.
- **python-stdnum:** the code must be in a stored list of 2,234 codes.
- **Why:** the list goes out of date and would then reject real codes. It also leaves out special codes such as 1400 (United Nations) and 1136 (ORF).
- **Source:** the regulator's [list of postal codes](https://data.rtr.at/api/v1/tables/plz.json), in which every code fits this rule, and [Wikipedia](https://en.wikipedia.org/wiki/Postal_codes_in_Austria) for the first digit and the special codes.
- **Not verified:** no official page was found for the first digit or for the two special codes.

### `be/bis`: a day past the end of a known month is rejected

- **Here:** day `00` means that the day is unknown. A day such as 30 February is rejected.
- **python-stdnum:** also treats a day past the end of the month as unknown.
- **Why:** same rule as `be/nn`.
- **Source:** see `be/nn`.
- **Details:** [#229](https://github.com/koblas/stdnum-js/pull/229)

### `be/iban`: the bank code is not looked up

- **Here:** any 3 digits are accepted as the bank code.
- **python-stdnum:** rejects codes that are not in its copy of the National Bank of Belgium's list.
- **Why:** the list changes. The bank's list of 11 December 2026 has five Belgian bank codes that are missing from the copy of January 2026: 128, 167, 606, 875 and 919.
- **Source:** the [bank identification codes](https://www.nbb.be/en/payment-systems/payment-standards/bank-identification-codes) of the National Bank of Belgium.

### `be/nn`: a day past the end of a known month is rejected

- **Here:** day `00` means that the day is unknown. A day such as 30 February is rejected.
- **python-stdnum:** also treats a day past the end of the month as unknown.
- **Why:** under the official rule, the day counts up from 00 only when the serial numbers run out. Going past the end of the month that way is too unlikely to justify accepting impossible dates.
- **Source:** [IT000 Rijksregisternummer](https://www.rijksregister.fgov.be/sites/default/files/documents/nl/rijksregister/onderrichtingen/IT-lijst/IT000_Rijksregisternummer.pdf), section "Onvolledige geboortedatum".
- **Details:** [#229](https://github.com/koblas/stdnum-js/pull/229)

### `be/vat`: check values 00, 98 and 99 are rejected

- **Here:** the last two digits must equal 97 minus the first 8 digits modulo 97, so they are always 01 to 97.
- **python-stdnum:** tests whether the sum is divisible by 97, which also accepts 00, 98 and 99.
- **Why:** the formula can't produce those values.
- **Source:** rule `u:mod97-0208` in the [Peppol BIS Billing 3.0 rules](https://github.com/OpenPEPPOL/peppol-bis-invoice-3/blob/master/rules/sch/PEPPOL-EN16931-UBL.sch#L75-L80).
- **Not verified:** no Belgian government page that states the formula was found.

### `bg/vat`: 10-digit numbers have no check digit

- **Here:** only the length and the digits of a 10-digit number are checked. 9-digit numbers keep their check digit.
- **python-stdnum:** requires a 10-digit number to pass one of the personal, foreigner or other check digits.
- **Why:** since 2024 a 10-digit number is an official number from the National Revenue Agency, which publishes no check digit for it.
- **Source:** none recorded. The module doc comment states the rule without a link.
- **Not verified:** the 2024 change, against an official page.

### `ca/bn`: more kinds of program account are accepted

- **Here:** a 15-character number can have any of the 17 program identifiers found on the Canada Revenue Agency's pages, such as `RR` for registered charities.
- **python-stdnum:** accepts `RC`, `RM`, `RP` and `RT`. Its master branch also accepts `RR` and `RZ`.
- **Why:** businesses, charities and other organizations get numbers with the other identifiers too.
- **Source:** [Program accounts you may need](https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/business-registration/business-number-program-account/need-program-accounts.html) lists 13. [Direct deposit for businesses](https://www.canada.ca/en/revenue-agency/services/about-canada-revenue-agency-cra/direct-deposit/business.html) adds `CT`, `DT`, `RA` and `ZA`.
- **Not verified:** whether the agency has other identifiers. No page was found that says its list is complete.

### `cn/ric`: only the province code is checked, and 83 is accepted

- **Here:** the first 2 digits must be a province code, or 83.
- **python-stdnum:** checks all 6 digits against a dated county table built from Chinese Wikipedia. The table doesn't have 830000.
- **Why:** the table has about 6,900 lines, changes over time and isn't from an official source. People from Taiwan with a residence permit have had numbers that start with 830000 since 2018.
- **Source:** [GB 11643-1999](https://zh.wikipedia.org/wiki/中华人民共和国公民身份号码), as described on Wikipedia, and [article 3 of the 2018 rules for residence permits](https://www.gov.cn/zhengce/content/2018-08/19/content_5314865.htm).
- **Details:** [#233](https://github.com/koblas/stdnum-js/pull/233)

### `cn/uscc`: the first character can be A, N or Y

- **Here:** the first character is a digit, A, N or Y.
- **python-stdnum:** accepts only a digit.
- **Why:** the character stands for the office that registered the organization. A is the military, N is agriculture and Y is any other.
- **Source:** [Sanming city government](http://www.sm.gov.cn/wz/hdjlzsk/tjj/tjzs/202309/t20230913_1942920.htm), and [a copy of amendment 1 to GB 32100-2015](https://zh.wikisource.org/wiki/GB_32100—2015《法人和其他组织统一社会信用代码编码规则》国家标准第1号修改单) on Wikisource.

### `cr/cpj`: the last six characters can have letters

- **Here:** the last six characters can be digits or the letters A to Z.
- **python-stdnum:** accepts only digits.
- **Why:** the six digit sequence was expected to run out in the last quarter of 2026. New numbers then look like `3-101-A00001`.
- **Source:** [notice of the Registro Nacional](https://www.rnpdigital.com/personas_juridicas/documentos/Comunicado%20DG%20cambio%20formato%20de%20cedula%20juridica.pdf).
- **Not verified:** the date the change started, and which letters are used in which places.

### `cz/bankaccount`: the bank is not checked, and two digits other than 0 are required

- **Here:** any 4-digit bank code is accepted. The account needs at least two digits other than 0, and nothing may follow the bank code.
- **python-stdnum:** accepts only bank codes from a stored list. It also accepts an account of only zeros, and ignores anything after the bank code, so `/01005` is read as `/0100`.
- **Why:** banks come and go. In December 2026 the stored list had no 6600, 7101 or 8620, so real accounts were rejected. The rule about two digits is in the decree.
- **Source:** [Decree 169/2011](https://www.cnb.cz/export/sites/cnb/en/legislation/.galleries/decrees/decree_169_2011.pdf), article 5 and annex, and the Czech National Bank's [list of codes](https://www.cnb.cz/cs/platebni-styk/.galleries/ucty_kody_bank/download/kody_bank_CR.csv).

### `cz/rc`: impossible months are rejected, and remainder 10 from 1985 on

- **Here:** the month must be 1 to 12, 21 to 32, 51 to 62 or 71 to 82, and numbers with 9 digits can't use 21 to 32 or 71 to 82. When the first 9 digits modulo 11 give 10, check digit 0 is accepted only for birth years before 1985.
- **python-stdnum:** also accepts months such as 41, and all months in numbers with 9 digits. It accepts remainder 10 for any year.
- **Why:** 20 is added to the month only when the numbers for a day run out, and only in numbers with 10 digits. An internal regulation (FSÚ Č. Vk. 2898/1985) ended the exception for remainder 10.
- **Source:** the Czech [health data standard](https://dastacr.cz/dasta/hypertext/DSBET.htm), which quotes Act 133/2000, for the month. [domzo13.cz: Rodná čísla](https://www.domzo13.cz/sw/evok/help/born_numbers.html), which python-stdnum cites too, for remainder 10.
- **Not verified:** both pages say that a few numbers with remainder 10 may have been given out after 1985. They would be rejected here.

### `de/handelsregisternummer`: the court is not checked, and GsR is accepted

- **Here:** any court name is accepted, also with "Amtsgericht" or "AG" in front, and `GsR` is a valid register. The compact form is upper case and keeps the court as written, so `Berlin` and `Berlin (Charlottenburg)` give different results. A court name with a digit in it is rejected.
- **python-stdnum:** accepts only courts from a list and returns the name in that list. It rejects `GsR`.
- **Why:** the list lacks courts and spellings such as Halle (Saale), Karlsruhe and Freiburg im Breisgau, and registers keep moving between courts. GsR is the register for civil law partnerships (eGbR), open since 1 January 2024.
- **Source:** the official [list of courts](https://www.xrepository.de/details/urn:xoev-de:xjustiz:codeliste:gds.gerichte), version 3.7. All 1,191 local courts in it, 422 of them closed, are accepted here. For GsR, the [Gesellschaftsregisterverordnung, annex 1](https://www.gesetze-im-internet.de/gesrv/anlage_1.html).
- **Not verified:** the annex could not be opened. The list of courts doesn't say which ones keep a register. The limits of 6 digits and 3 letters come from python-stdnum.

### `de/idnr`: the same digit three times in a row is rejected

- **Here:** a digit can appear three times in the first 10 digits, but not at three places in a row.
- **python-stdnum:** accepts three in a row.
- **Why:** the tax offices never give out such a number.
- **Source:** section 2 of the German tax offices' [guide to checking tax numbers](https://download.elster.de/download/schnittstellen/Pruefung_der_Steuer_und_Steueridentifikatsnummer.pdf) (ELSTER).

### `de/leitweg`: an empty middle part is rejected

- **Here:** `991--35` is invalid.
- **python-stdnum:** accepts it when the check digits match.
- **Why:** the hyphen before the middle part is only used when there is a middle part.
- **Source:** [Leitweg-ID format specification 2.0.2](https://e-rechnung.service.rlp.de/fileadmin/zre-upload.rlp.de/allgemeine_Dokumente/Leitweg-ID-Formatspezifikation-v2-0-2.pdf), table 1, element 5.

### `ec/ruc`: company numbers have no check digit

- **Here:** when the third digit is 9, or it is 6 and the 10th digit is 0, only the length, the province and the establishment number are checked.
- **python-stdnum:** applies the old modulus 11 check digit. If a number fails one reading, it also tries another, so it accepts a few with establishment number 000.
- **Why:** the tax authority says these numbers have no specific validation algorithm, and the old check rejects real registered numbers.
- **Source:** [SRI electronic invoicing](https://www.sri.gob.ec/web/intersri/facturacion-electronica) and [minka.gob.ec issue 32](https://minka.gob.ec/mintel/ge/rutr/gobec_forms/-/issues/32).
- **Details:** [#196](https://github.com/koblas/stdnum-js/pull/196)

### `es/cae`: any activity code of the right shape is accepted

- **Here:** the two-character activity code must be a letter followed by a letter or digit.
- **python-stdnum:** checks the code against the list from 2007.
- **Why:** the list has changed since. A 2019 order replaced it, and a 2025 order added codes for e-cigarette liquids and nicotine products, so python-stdnum rejects numbers with newer codes, such as `T2`.
- **Source:** orders [HAC/135/2019](https://www.boe.es/buscar/doc.php?id=BOE-A-2019-2144) and [HAC/86/2025](https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1732).
- **Not verified:** the orders were read only as search results.

### `es/dni`: numbers starting with K, L or M are accepted

- **Here:** `K` (under 14), `L` (living abroad) and `M` (foreigners without an NIE) are accepted, with the check letter calculated from the 7 digits.
- **python-stdnum:** `es.dni` accepts only digits before the check letter.
- **Why:** these numbers take the place of a DNI for people who don't have one.
- **Source:** the [OECD sheet for Spain](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/SPAIN-TIN.pdf), as cited in the module.
- **Not verified:** the sheet was not opened when this entry was written.

### `eu/at_02`: the length and the format are checked

- **Here:** the number must have 8 to 35 characters: two letters, two digits, a business code of 3 and a national identifier of 1 to 28.
- **python-stdnum:** checks only the characters and the check digits, so it accepts `0001`.
- **Why:** the standard below sets the parts and the maximum of 35.
- **Source:** Spanish banking standard [19.14](https://www.caixabank.cat/deployedfiles/empresas/Estaticos/pdf/Transferenciasyficheros/Cuaderno19_14_Febrero2014.pdf), section 3.2.2.
- **Not verified:** the European [EPC262-08](https://www.europeanpaymentscouncil.eu/document-library/guidance-documents/creditor-identifier-overview) could not be opened. The national identifier's own rules differ by country and are not checked.

### `eu/eic`: the letter for the kind of object is checked

- **Here:** the third character must be A, T, V, W, X, Y or Z.
- **python-stdnum:** accepts any letter, digit or minus sign there.
- **Why:** the manual lists only these seven kinds.
- **Source:** ENTSO-E [EIC reference manual](https://eepublicdownloads.entsoe.eu/clean-documents/EDI/Library/EIC_Reference_Manual_Release_5_5.pdf), chapters 4.2 and 5.3.

### `eu/excise`: 13 characters are required, and only the format is checked

- **Here:** the number must have a country code and 11 letters or digits. `EL` is accepted for Greece as well as `GR`. French numbers get no extra checks.
- **python-stdnum:** pads short numbers with zeros, so a cut-off number is valid. It accepts any characters after the country code, rejects `EL`, and requires French numbers to start with `FR0` and have the letter E, N, C or B in ninth place.
- **Why:** a number with missing characters should be rejected. The French rule rejects numbers that French customs uses in its own examples, such as `FR099515A0011`, and customs says that new numbers start with `FR1`. That is also why `fr/accise` wasn't ported.
- **Source:** French customs' [DTI+ error guide](https://www.douane.gouv.fr/sites/default/files/uploads/files/2025/Guide%20explicatif%20des%20principales%20erreurs%20en%20DTI%2B.pdf) (2025), and the Irish [EMCS trader guide](https://www.revenue.ie/en/online-services/support/documents/emcs/technical-information/emcs-trader-guide.pdf) for `EL`.
- **Not verified:** the EMCS trader guide was read only as a search result. It speaks of country codes in general, so `GR` is still accepted.

### `eu/nace`: only revision 2.1 is checked

- **Here:** codes that exist only in revision 2.0, such as 62.01, are rejected.
- **python-stdnum:** checks revision 2.1 too, but can be told to use revision 2.0.
- **Why:** revision 2.1 is the current one, and `validate()` takes no options here.
- **Source:** [Regulation (EC) No 1893/2006](https://eur-lex.europa.eu/eli/reg/2006/1893/2025-01-01/eng), as amended by Regulation (EU) 2023/137.
- **Not verified:** the regulation could not be opened. The codes come from [Eurostat's manual](https://www.cso.ie/en/media/csoie/methods/cars/NACE_Rev._2.1_Manual_and_Guidelines.pdf) and match python-stdnum's list.

### `fi/associationid`: numbers below 100 are not checked against a list

- **Here:** any number from 1 to 999999 is accepted. A value of only zeros is rejected.
- **python-stdnum:** accepts only 42 of the numbers from 1 to 99, and accepts `000` to `000000`.
- **Why:** the list holds the short numbers that were registered in 2015. It is not a rule about the format, and it rejects numbers of associations that had left the register by then.
- **Source:** none for the list. The [commit that added it](https://github.com/arthurdejong/python-stdnum/commit/db24746) calls it a whitelist of registered short numbers. The [Finnish Patent and Registration Office](https://www.prh.fi/en/companiesandorganisations/yhdistysrekisteri/business_id.html) stopped using the numbers on 18 September 2019.
- **Not verified:** no official source was found for the length of 1 to 6 digits or for the first number being 1.

### `fr/rcs`: cities with spaces and the letters C and D are accepted

- **Here:** `RCS Le Mans B ...` is valid, the letter can be A, B, C or D, and the compact form is upper case.
- **python-stdnum:** rejects cities with a space and the letters C and D, and keeps the case of the city.
- **Why:** several registries are in cities with a space in the name, and civil companies are registered under D.
- **Source:** the Paris commercial court registry's [list for civil companies](https://greffe-tc-paris.fr/procedure_sheet_download/mentionsrcsimmatsc), which calls their register "RCS D".
- **Not verified:** that page was read only as a search result. No source was found for C (economic interest groups).

### `fr/tva`: the SIREN can fail the Luhn check, and the check characters can be FR

- **Here:** when both check characters are digits, only those check digits are verified. When one is a letter, the SIREN must pass the Luhn check too. `FR` is removed as the country code only from a 13 character number, so an 11 character number that starts with `FR` is valid when `FR` fits as its check characters.
- **python-stdnum:** the SIREN must always pass the Luhn check, except in numbers from Monaco. It removes `FR` from the start of any number, so it rejects the 11 character form of a number whose check characters are `FR`.
- **Why:** at least one active French VAT number has the right check digits and a SIREN that fails the Luhn check. At least one has the check characters `FR`, and the compact form of that number must be valid too.
- **Source:** the European Commission's [VIES service](https://ec.europa.eu/taxation_customs/vies/) confirmed the first number on 2026-12-31. [php-stdnum](https://github.com/php-stdnum/php-stdnum/blob/main/docs/reference/fr.md) found it in the French tax office's [list of active numbers](https://data.economie.gouv.fr/explore/dataset/numeros-de-tva-intracommunautaires-francais/), which also has the number with `FR`.
- **Not verified:** how many numbers are like this. php-stdnum reports one in about 4.8 million for the first kind, and the list had one of the second kind on 2027-01-01. No official text for either rule was found.

### `gb/upn`: the local authority is not checked

- **Here:** any three digits are accepted for the local authority.
- **python-stdnum:** accepts only codes from a list made in 2011.
- **Why:** that list has no Welsh codes and none of the English ones added since, such as 838 to 839 and 940 to 943, so real numbers are rejected. It also rejects the example in the official guide. A new list would soon be out of date too, as more councils change in April 2027. The check letter already catches any single wrong digit.
- **Source:** the [UPN guide](https://www.gov.uk/government/publications/unique-pupil-numbers), which says that numbers from Welsh schools are kept, and the [current codes](https://get-information-schools.service.gov.uk/Guidance/LaNameCodes).

### `gb/vat`: `/` is a separator and `.` is not

- **Here:** a `/` in the number is removed before the check, like a space or a hyphen. A `.` is not removed, so `980/7806/84` is valid and `980.7806.84` fails with `InvalidLength`.
- **python-stdnum:** removes `.` and not `/`. It accepts `980.7806.84` and rejects `980/7806/84`.
- **Why:** no reason is recorded for either list of separators. Both libraries accept spaces and hyphens.
- **Source:** none. [GOV.UK](https://www.gov.uk/register-for-vat/selling-or-moving-goods-between-northern-ireland-and-the-eu) writes the number with a space after the prefix and no other separator.
- **Not verified:** whether VAT numbers are written with a `/` or a `.` anywhere.

### `gh/tin`: Ghana Card PINs are accepted

- **Here:** the PIN on the Ghana Card is valid: `GHA` or another country code, 8 or 9 digits, and a check character, which is a digit or a letter. The 11 character TIN is checked as before.
- **python-stdnum:** accepts only the 11 character TIN.
- **Why:** since 2021-04-01 the PIN is the tax number of individuals. Companies and other legal entities keep their TIN.
- **Source:** the [Ghana Revenue Authority](https://gra.gov.gh/tin/) for the change, and the [OECD sheet for Ghana](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/ghana-tin.pdf) for the format and the country codes of foreigners.
- **Not verified:** a rule for the check character, so it is not checked. Any three letters are accepted as the country code.

### `id/nik`: current province codes are used

- **Here:** the first 2 digits must be one of the 38 current province codes, including 65 and 92 to 96.
- **python-stdnum:** checks the first 4 digits against an older table without North Kalimantan and the Papua provinces created in 2022.
- **Why:** the old table rejects numbers issued in those provinces.
- **Source:** Ministry of Home Affairs decrees [100.1.1-6117 of 2022](https://id.wikisource.org/wiki/Halaman:Kepmendagri_Nomor_100.1.1-6117_Tahun_2022.pdf/3496) and 300.2.2-2430 of 2025, [as tabulated here](https://github.com/cahyadsn/wilayah#data-kepmendagri-no-30022-2430-tahun-2025).
- **Not verified:** the 2025 decree itself. Codes 65, 92 and 96 rest on that table.
- **Details:** [#214](https://github.com/koblas/stdnum-js/pull/214)

### `ie/pps`: the letter Z is accepted at the end

- **Here:** the second letter can be `Z`, as well as `A`, `B`, `H`, `T`, `W` and `X`. The check ignores it, as it does for `T`, `W` and `X`.
- **python-stdnum:** rejects `Z`.
- **Why:** employers added `X`, `T` or `Z` to a PPS number until 31 December 2018, so older records can hold any of them.
- **Source:** Revenue's [Tax and Duty Manual, part 42-04-35A](https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-42/42-04-35a.pdf).
- **Not verified:** that the check ignores the letter. The manual doesn't say so.

### `in/gstin`: tax collectors, tax deductors and state codes 38 and 97 are accepted

- **Here:** the 14th character can be `C` (marketplace that collects tax) or `D` (tax deductor) as well as `Z`, and with `D` characters 3-12 can be a TAN. 38 (Ladakh) and 97 (Other Territory) are valid state codes.
- **python-stdnum:** requires `Z` and a PAN, and rejects both state codes. Its unreleased code accepts 38.
- **Why:** such numbers are registered and in use.
- **Source:** [CGST rule 10(1)](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter3/rule10_v1.00.html) for the PAN or TAN, the pattern `tdsid` in the [GST portal's script](https://static.gst.gov.in/uiassets/js/common/directives2.0.js) for `D` with either, and the [ClearTax state list](https://docs.cleartax.in/cleartax-docs/e-invoicing-api/e-invoicing-api-reference/resources-and-master/state-master) for the state codes.
- **Not verified:** an official page that names `C`. Its meaning rests on unofficial copies of the taxpayer register, where numbers with `C` are tax collectors filing GSTR-8. The pattern `gstin` in the portal's script lets `C` and `D` through, but also `1`-`9`, `A`, `B` and `E`-`J`. Those stay refused here, because no official source for who gets them was found. The state list was not opened.
- **Details:** [#296](https://github.com/koblas/stdnum-js/pull/296)

### `is/kennitala`: personal numbers have no check digit, and system IDs are accepted

- **Here:** the check digit is verified only for organisations. A mistyped check digit in a personal number is not caught. Any ten digits starting with 8 or 9 are accepted as a system ID (kerfiskennitala) of an individual.
- **python-stdnum:** verifies the check digit for everybody, and rejects a first digit of 8 or 9.
- **Why:** since 14 December 2026, Iceland's national registry issues personal numbers without a calculated check digit. The birth date can't tell old numbers from new ones, because people of any age can be newly registered. System IDs in the new form hold no birth date or check digit: the registry says that all digits after the first are random.
- **Source:** [Þjóðskrá: Kennitölur án vartölu](https://www.skra.is/folk/eg-i-thjodskra/um-kennitolur/kennitolur-an-vartolu/) and its [questions and answers](https://www.skra.is/folk/eg-i-thjodskra/um-kennitolur/kennitolur-an-vartolu/spurt-og-svarad-um-kennitolur-an-vartolu). For system IDs, its [May 2021 briefing](https://www.skra.is/library/Samnyttar-skrar-/Folk/eg-i-thjodskra/Kynning_uppl%C3%BDsingafundur_mai2021.pdf) and [System ID number](https://www.skra.is/english/people/my-registration/id-numbers/system-id-number/) page.
- **Not verified:** that organisations' numbers keep the check digit. The registry says that the change covers individuals, and no official statement about organisations was found. Also not verified: that system IDs in the new form are in use, because the English page says that the change was postponed indefinitely. That page gives a first digit of 8 only, the briefing 8 or 9.
- **Details:** [#301](https://github.com/koblas/stdnum-js/pull/301)

### `kr/brn`: the check digit is verified

- **Here:** the last digit must match the check digit.
- **python-stdnum:** checks only the length and three fields.
- **Why:** it catches typing mistakes. Of the 231 numbers in python-stdnum's tests, 228 pass, and one of the other 3 looks like a placeholder.
- **Source:** [oppadu.com](https://www.oppadu.com/formulas/business-registration-number-check/), a secondary source.
- **Not verified:** no National Tax Service document for the algorithm was found.

### `kr/rrn`: no check digit since 2020 or for foreign residents

- **Here:** for births from 2020 on, and for alien registration numbers (7th digit 5 to 8), only the length, the digits and the birth date are checked.
- **python-stdnum:** applies the region and check digit rules to all of them.
- **Why:** numbers issued since October 2020 end in random digits. For alien registration numbers, no check digit formula has been published.
- **Source:** [Financial News, 2020-06-29](https://www.fnnews.com/news/202006291754239525) for the random digits, and the [Enforcement Decree of the Immigration Act, Article 40-3](https://elaw.klri.re.kr/kor_service/lawViewMultiContent.do?hseq=68893) for alien registration numbers.
- **Not verified:** the Minister of Justice's rule for alien registration numbers, which isn't public.
- **Details:** [#202](https://github.com/koblas/stdnum-js/pull/202), [#256](https://github.com/koblas/stdnum-js/pull/256)

### `lv/pvn`: personal codes starting with 32 to 39 have no check digit

- **Here:** a personal code that starts with 32 to 39 has no birth date and no check digit, so only the length and the digits are checked. A typing mistake in it is not caught.
- **python-stdnum:** verifies a check digit for codes that start with 32, and rejects 33 to 39 because they are not a day of the month.
- **Why:** codes issued since 2017-07-01 start with 3 and a random digit from 2 to 9, and all their other digits are random. A check digit would reject about 9 in 10 of them.
- **Source:** [section 6 of the Law on the Register of Natural Persons](https://likumi.lv/ta/id/296185), the [office that issues the codes](https://www.pmlp.gov.lv/en/change-personal-identity-number) and the [OECD sheet](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/latvia-tin.pdf).
- **Not verified:** the rule against real codes. The sources describe the digits as random, but none says in so many words that there is no check digit. Microsoft Purview lists a checksum for Latvian personal codes, without a source.
- **Details:** [#361](https://github.com/koblas/stdnum-js/pull/361)

### `mc/tva`: the check characters can be FR

- **Here:** `FR` is removed as the country code only from a 13 character number, so a number whose check characters are `FR` is valid with and without the country code.
- **python-stdnum:** removes `FR` from the start of any number, so it rejects the 11 character form of such a number.
- **Why:** the number is checked the same way as `fr/tva`, where `FR` is a possible pair of check characters.
- **Source:** none for Monaco. The French tax office's [list of active numbers](https://data.economie.gouv.fr/explore/dataset/numeros-de-tva-intracommunautaires-francais/) has a French number with these check characters.
- **Not verified:** whether a number from Monaco with the check characters `FR` exists.

### `md/idno`: the first digit must be 1

- **Here:** a number that starts with any other digit is rejected.
- **python-stdnum:** accepts any first digit, so it also accepts personal numbers (IDNP), which start with 2.
- **Why:** the tax service says that a company number starts with 1 and a personal number with 2.
- **Source:** [OECD sheet for Moldova](https://oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Moldova-TIN.pdf), which cites Government Decision 272/2002.

### `nl/postcode`: 0001 to 0999 are accepted

- **Here:** the numbers 0001 to 0999 are valid. The compact form has no space.
- **python-stdnum:** accepts only 1000 to 9999, and returns the code with a space.
- **Why:** in 2025 this range was set aside for Bonaire, Sint Eustatius and Saba, which were expected to start using it from the end of 2026.
- **Source:** [Staatscourant 2025, 13802](https://zoek.officielebekendmakingen.nl/stcrt-2025-13802.pdf), article 2.
- **Not verified:** whether the codes are in use yet. No official page was found for the letters SA, SD and SS.

### `no/fodselsnummer`: wider rules from 2032 on

- **Here:** from 1 January 2032, the first check digit can have up to four values, and the serial number is not used to find the century of birth. The date comes from the computer's clock. Until then the old rules apply.
- **python-stdnum:** uses the old rules only.
- **Why:** Norway gives out numbers with the wider rules from that date, also to people born earlier. Before that date nobody can hold one.
- **Source:** the Norwegian Tax Administration's page on [the new number from 2032](https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/).

### `nz/bank`: branches use allocated ranges, and more check digits are verified

- **Here:** any branch inside a bank's allocated range is accepted. The check digit is verified for banks 05 and 88. For banks 09, 26, 28 and 29, the digits of each product are added, so 27 counts as 9.
- **python-stdnum:** `nz.bankaccount` accepts only branches in its copy of the current register. It has no check digit rule for banks 05 and 88. For the other four, it takes the remainder of each product after dividing by 9, so 27 counts as 0.
- **Why:** accounts keep their numbers when a branch closes. The check digit rules follow the Inland Revenue specification.
- **Source:** the [Payments NZ bank branch register](https://www.paymentsnz.co.nz/resources/industry-registers/bank-branch-register/) and section 6 of the [Inland Revenue payroll specification](https://www.ird.govt.nz/-/media/project/ir/home/documents/digital-service-providers/software-providers/payroll-calculations-business-rules-specifications/payroll-calculations-and-business-rules-specification.pdf).
- **Not verified:** that accounts at closed branches keep their numbers. Banks 09, 26, 28 and 29 are no longer in the specification, which still describes their calculation.
- **Details:** [#241](https://github.com/koblas/stdnum-js/pull/241)

### `nz/ird`: the upper limit is 200,000,000

- **Here:** numbers up to 200,000,000 are accepted.
- **python-stdnum:** stops at 150,000,000.
- **Why:** Inland Revenue raised the limit in February 2026.
- **Source:** [Inland Revenue](https://www.ird.govt.nz/updates/news-folder/2026/increase-to-ird-number-validation-upper-limit).
- **Details:** [#266](https://github.com/koblas/stdnum-js/pull/266)

### `om/vat`: the check character is verified only when digits 3 and 4 are 0

- **Here:** if the third or fourth digit isn't 0, only the format is checked.
- **python-stdnum:** (added after version 2.2) ignores those two digits, but verifies the check character for every number.
- **Why:** the Tax Authority doesn't publish the rule. All 22 known numbers match ISO 7064 MOD 11-2 over digits 3 to 9, and all have 0 in those two places. Under that rule python-stdnum would reject most valid numbers with other values there.
- **Source:** [Lookuptax](https://www.lookuptax.com/validate/oman/vat), which says that no rule is published and that some numbers end in X. The rule itself comes from the numbers in python-stdnum's tests.
- **Not verified:** the rule, against an official document. Oman's [Peppol rules](https://docs.peppol.eu/poac/om/pint-om/trn-invoice/rule/PINT-jurisdiction-aligned-rules/) say "10 digits" and don't mention X.

### `ro/cif`: tax numbers starting with 9000 are accepted

- **Here:** 9000 followed by 9 digits is a valid number of a person. Only the format is checked.
- **python-stdnum:** checks every number of 13 digits as a CNP, so it rejects nearly all of these.
- **Why:** the tax office gives this number, called a NIF, to people who don't live in Romania and have no CNP.
- **Source:** [OECD sheet](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/romania-tin.pdf).
- **Not verified:** whether the number has a check digit. The sheet gives none.

### `ro/cnp`: 29 February 2000 is accepted for residents

- **Here:** a code that starts with 7 or 8 may have a birth date in the 1900s or in the 2000s, so 29 February 2000 is valid.
- **python-stdnum:** reads the birth date of these codes as 19xx, and 1900 had no 29 February.
- **Why:** 7 and 8 mark a foreign resident, male or female. Unlike 1 to 6, they don't encode the century.
- **Source:** the [OECD sheet for Romania](https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/romania-tin.pdf), which gives a century for 1 to 6 and none for 7 and 8. [Romanian Wikipedia](https://ro.wikipedia.org/wiki/Cod_numeric_personal) cites annex 3 of the rules for applying the asylum law 122/2006, and the [cnp-spec](https://github.com/vimishor/cnp-spec/blob/master/spec.md) draft says "century does not apply".
- **Not verified:** the text of the annex itself. The sources don't describe 9, so it is still read as 19xx, as in python-stdnum.

### `ru/ogrn`: only numbers that identify a company or sole trader are accepted

- **Here:** a 13-digit number must start with 1 or 5, and a 15-digit number with 3.
- **python-stdnum:** accepts 13 digits starting with 1 to 9, and 15 digits starting with 3 or 4.
- **Why:** the other first digits mark later entries in the register about the same holder (ГРН and ГРНИП), not the holder itself.
- **Source:** Ministry of Finance [order 165n](https://legalacts.ru/doc/prikaz-minfina-rossii-ot-30102017-n-165n-ob-utverzhdenii/) of 2017 for companies, and the [number structure](https://ru.wikipedia.org/wiki/Основной_государственный_регистрационный_номер) on Russian Wikipedia for sole traders.
- **Not verified:** the order was read only as a search result.

### `se/personnummer`: coordination numbers are accepted

- **Here:** a day from 61 to 91 is a coordination number (samordningsnummer), which adds 60 to the day of birth. Birth years before 1800 are rejected.
- **python-stdnum:** `se.personnummer` rejects coordination numbers and has no lower limit on the year.
- **Why:** coordination numbers identify people who aren't in the Swedish population register. The numbers were introduced in 1947, so nobody born before 1800 has one.
- **Source:** [Skatteverket](https://www.skatteverket.se/servicelankar/otherlanguages/englishengelska/individualsandemployees/coordinationnumbers.4.1657ce2817f5a993c3a7d2a.html), as cited in the module.
- **Not verified:** the page was not opened when this entry was written.

### `sg/uen`: entity types EC, FS, HC, PW and VC are accepted

- **Here:** these five types are valid.
- **python-stdnum:** rejects them.
- **Why:** Singapore issues numbers with these types.
- **Source:** the government's [UEN register](https://data.gov.sg/collections/1/view), updated 2026-12-15.
- **Not verified:** the uen.gov.sg page that should list the types. EC rests on a single registered entity.
- **Details:** [#298](https://github.com/koblas/stdnum-js/pull/298)

### `si/emso`: numbers with remainder 1 are rejected

- **Here:** when the weighted sum of the first 12 digits modulo 11 gives 1, no check digit is valid. `si/jmbg` follows the same rule.
- **python-stdnum:** accepts check digit 0 for them.
- **Why:** the check digit would be 10, so the registry skips that serial number.
- **Source:** [Decree on the personal identification number](https://pisrs.si/api/uradni-list/objava/u1999008.pdf) (Official Gazette 8/1999), article 4.
- **Not verified:** numbers given out before 1999 or in other parts of Yugoslavia, which some people in Slovenia hold. The decree covers only numbers that the Slovenian registry assigns.

### `sk/rc`: the extra Czech rules don't apply

- **Here:** only 50 can be added to the month, and a number with 10 digits must always divide by 11.
- **python-stdnum:** uses the Czech rules. It also accepts 20 or 70 added to the month, and check digit 0 when the first 9 digits modulo 11 give 10.
- **Why:** Slovak law has neither rule. Numbers given out before the law stay valid only if they meet its conditions.
- **Source:** [Act 301/1995](https://static.slov-lex.sk/static/SK/ZZ/1995/301/20240715.html), sections 2 and 10.
- **Not verified:** whether anyone in Slovakia still holds a number with remainder 10. About a thousand were given out in Czechoslovakia up to 1985, according to [Wikipedia](https://sk.wikipedia.org/wiki/Rodn%C3%A9_%C4%8D%C3%ADslo). They are rejected here.

### `sv/nit`: DUI numbers are accepted

- **Here:** the number of the ID card (DUI, 8 digits and a check digit) is valid, as the number of an individual. The 14 digit NIT is checked as before.
- **python-stdnum:** accepts only the 14 digit NIT.
- **Why:** since a reform of November 2021 adult Salvadorans have one number for both documents. Companies, minors and foreigners keep the 14 digits.
- **Source:** the [parliament](https://www.asamblea.gob.sv/node/11734) for the reform, and the [Supreme Court](https://www.csj.gob.sv/wp-content/uploads/2022/03/09.03.2022-Indicaciones-relativas-a-la-homologacion-del-DUI-y-NIT-boletin-01.pdf) for who keeps the 14 digits.
- **Not verified:** an official page for the check digit of the DUI. The rule is from a [forum post](https://www.svcommunity.org/forum/programacioacuten/como-calcular-digito-verificador-del-dui-y-nit/msg951882/#msg951882), like the one for the NIT.

### `tw/ubn`: the check sum must be divisible by 5

- **Here:** a weighted sum divisible by 5 is valid.
- **python-stdnum:** version 2.2 requires it to be divisible by 10.
- **Why:** the Ministry of Finance relaxed the rule on 2023-04-01 to make more numbers available.
- **Source:** the [Fiscal Information Agency](https://www.fia.gov.tw/singlehtml/3?cntId=c4d9cff38c8642ef8872774ee9987283), as cited in the module.
- **Not verified:** the page was not opened when this entry was written.

### `us/atin`: the 9 and the 93 are checked, and separators can be anywhere

- **Here:** the first digit must be 9, and the fourth and fifth digits must be 93. Dashes and spaces are removed wherever they are.
- **python-stdnum:** accepts any nine digits, with a dash only in the standard places.
- **Why:** the IRS issues ATINs only in the form 9NN-93-NNNN. Every validator in this library handles separators this way.
- **Source:** [Internal Revenue Manual 3.13.40](https://www.irs.gov/irm/part3/irm_03-013-040).

### `us/ein`: separators can be anywhere

- **Here:** dashes and spaces are removed wherever they are.
- **python-stdnum:** allows a dash only in the standard place.
- **Why:** every validator in this library handles separators this way.
- **Source:** none. This is about how input is handled, not about the number.

### `us/itin`: 50 to 65 is allowed, and separators can be anywhere

- **Here:** the fourth and fifth digits can also be 50 to 65. Dashes and spaces are removed wherever they are.
- **python-stdnum:** allows only 70 to 88, 90 to 92 and 94 to 99, and a dash only in the standard places.
- **Why:** the IRS also issues numbers with 50 to 65. Every validator in this library handles separators this way.
- **Source:** [IRS Publication 4757](https://www.irs.gov/pub/irs-pdf/p4757.pdf) and [Internal Revenue Manual 3.21.263](https://www.irs.gov/irm/part3/irm_03-021-263r).

### `us/ptin`: all zeros and all nines are rejected

- **Here:** P00000000 and P99999999 are rejected. Spaces are removed wherever they are.
- **python-stdnum:** accepts both numbers, and allows no space inside a number.
- **Why:** the valid range is P00000001 to P99999998. Every validator in this library handles separators this way.
- **Source:** [Internal Revenue Manual 3.12.220](https://www.irs.gov/irm/part3/irm_03-012-220r).

### `us/rtn`: the first two digits are checked

- **Here:** the first two digits must be 00 to 12, 21 to 32, 61 to 72 or 80.
- **python-stdnum:** accepts any first two digits.
- **Why:** the other series are reserved, so no bank has such a number.
- **Source:** American Bankers Association, [routing number policy](https://www.aba.com/news-research/analysis-guides/routing-number-policy-procedures).

### `us/ssn`: known sample numbers are rejected, and separators can be anywhere

- **Here:** 28 specific numbers are rejected: nine equal digits, such as 111-11-1111, and numbers that were printed on sample cards or used in advertising. Dashes and spaces are removed wherever they are.
- **python-stdnum:** rejects only three of them: 078-05-1120, 219-09-9999 and 457-55-5462. It allows dashes only in the standard places.
- **Why:** people copy these numbers from cards and forms. Every validator in this library handles separators this way.
- **Source:** the US housing department (HUD), for the [sample cards](https://www.hud.gov/sites/documents/43301x62hsgh.pdf) and the [equal digits](https://www.hud.gov/sites/dfiles/PIH/documents/50058errorcodes.pdf).
- **Not verified:** HUD lists 219-09-9998. That may be a mistake for 219-09-9999, which the Social Security Administration's history page gives, so only 219-09-9999 is rejected. The history page could only be read as a search result. No official source was found for 457-55-5462.

### `us/tin`: the rules of the separate US validators apply

- **Here:** a number must be valid for `us/ssn`, `us/itin`, `us/atin`, `us/ein` or `us/ptin`. Dashes and spaces are removed wherever they are, so 07-3456789 is read as an SSN.
- **python-stdnum:** accepts any nine digits, because its ATIN check does, with a dash only in the standard places. Its `format()` tries ATIN last, after EIN.
- **Why:** it follows from the entries for those validators. The compact form doesn't say which kind a number is, so `format()` prefers the form for a person.
- **Source:** see the entries for `us/atin`, `us/itin` and `us/ptin`.

### `ve/rif`: the letter C is accepted

- **Here:** the letter can be V, E, J, P, G or C. In the check digit, C counts the same as J.
- **python-stdnum:** rejects C.
- **Why:** communes and communal councils have had numbers with C since August 2015.
- **Source:** [news report on the first number with C](https://elestimulo.com/venezuela/2015-08-15/seniat-imprime-primer-rif-para-comunas-con-la-letra-c/). The value of C in the check digit comes from [Wikipedia](https://es.wikipedia.org/wiki/Registro_%C3%9Anico_de_Informaci%C3%B3n_Fiscal) and [Odoo](https://github.com/odoo/odoo/blob/master/odoo/addons/base/models/res_partner.py).
- **Not verified:** the value of C. No page of the tax office that gives it was found.

### `vn/mst`: personal numbers are accepted, and codes starting with 00 are rejected

- **Here:** a 12 digit personal identification number is valid, unless its year of birth is in the future. A 10 or 13 digit number can't start with 00.
- **python-stdnum:** accepts only 10 and 13 digits, and accepts 00.
- **Why:** since 2025-07-01 the personal identification number is the tax number of individuals, households and household businesses. In 10 and 13 digit numbers, the first two digits are the code of the province that issued the number, and the published lists of codes start at 01 (Hanoi).
- **Source:** [Article 11 of the Law on Tax Administration](https://english.luatvietnam.vn/law-on-tax-administration-no-108-2025-qh15-dated-december-10-2025-of-the-national-assembly-421539-doc1.html) and the [government's news portal](https://en.baochinhphu.vn/id-numbers-to-be-used-as-personal-tax-code-from-july-2025-111241230102120542.htm) for personal numbers, and [Circular 95/2016/TT-BTC](https://luatminhkhue.vn/van-ban/thong-tu-95-2016-tt-btc.aspx) for the first two digits.
- **Not verified:** the list of province and country codes in the first three digits of personal numbers, so any code is accepted. The circular was read only as a search result, and the official list of province codes was not found. The layout of personal numbers comes from Decree 137/2015, repealed in 2024. No newer rule defines it.

### `za/idnr`: numbers of refugees are accepted

- **Here:** digit 11 can be 0, 1 or 2.
- **python-stdnum:** accepts only 0 and 1.
- **Why:** 0 is a citizen, 1 a permanent resident and 2 a refugee.
- **Source:** South Africa's [OECD sheet](https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/South-Africa-TIN.pdf).
- **Not verified:** the Identification Act regulation was read only on [a private site](https://api.acts.co.za/identification-act-1997/r978_3__identity_number.php). It lists 0 for citizens and 1 for others, and doesn't mention refugees.
