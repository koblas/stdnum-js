/**
 * VAT TRN (رقم التسجيل الضريبي, United Arab Emirates VAT registration number).
 *
 * The Federal Tax Authority (FTA) gives this tax registration number (TRN) to
 * businesses registered for VAT. It is on every tax invoice. It has 15 digits.
 * The first digit is 1 and the last two are 03.
 *
 * The first ten digits are the tax identification number (TIN) of the business,
 * which is `ae/tin`. The 10th digit is its check digit.
 *
 * The FTA also gives 15-digit numbers for corporate tax and other taxes. A number
 * that doesn't end with 03 is not a VAT number, so it is rejected. Its first ten
 * digits can be checked with `ae/tin`.
 *
 * Check digit:
 *
 * The check digit is the 10th digit. Double the 1st, 3rd, 5th, 7th and 9th
 * digits. When a result has two digits, add them together. Add these results,
 * the 2nd, 4th, 6th and 8th digits and the check digit. The total must be a
 * multiple of 10. The last five digits are not part of the calculation.
 *
 * History:
 *
 * - 2026-12-29, 1.19.0 (#339): Added.
 *
 * Sources
 *   https://docs.peppol.eu/poac/ae/pint-ae/trn-invoice/rule/ibr-132-ae/
 *     (15 digits, starts with 1 and ends with 03)
 *   https://docs.peppol.eu/edelivery/codelists/v9.8/Peppol%20Code%20Lists%20-%20Participant%20identifier%20schemes%20v9.8.json
 *     (scheme AE:TIN: the check digit)
 *   https://mof.gov.ae/wp-content/uploads/2026/10/UAE-Electronic-Invoicing-Guidelines_En.pdf
 *     (the first ten digits are the TIN)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValidate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'United Arab Emirates VAT Registration Number',
  localName: 'رقم التسجيل الضريبي',
  abbreviation: 'TRN',
  examples: ['100266463700003', '100023129800003'],
  formats: ['nnnnnnnnnnnnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!value.startsWith('1') || !value.endsWith('03')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!luhnChecksumValidate(value.slice(0, 10))) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: true,
    };
  },
};

export const {
  name,
  localName,
  abbreviation,
  examples,
  formats,
  validate,
  format,
  compact,
} = impl;
