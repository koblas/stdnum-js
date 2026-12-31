/**
 * VATIN (Omani VAT identification number).
 *
 * The VATIN is issued by the Oman Tax Authority to businesses registered for
 * VAT. It is "OM" followed by nine digits and a check character, which is a
 * digit or X.
 *
 * The Tax Authority doesn't publish how the check character is calculated. All
 * 22 numbers in python-stdnum's tests (published by businesses) match ISO 7064
 * MOD 11-2 over the seven digits before it, leaving out the first two. In all of
 * them the third and fourth digits are 0, so nothing shows how other values
 * count. The check character is only verified when both are 0. This differs from
 * python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The check character is the last character, after "OM" and nine digits. The
 * library checks it only when the 3rd and 4th of the nine digits are both 0.
 * Any other number passes without a check.
 *
 * Start with 0. For each of the 5th to 9th digits, from left to right, add the
 * digit to the running number, double the result, divide it by 11 and keep the
 * remainder. After the last digit, subtract the running number from 12. Divide
 * the result by 11 and take the remainder. A remainder from 0 to 9 is the check
 * character. A remainder of 10 gives X.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#307): Added.
 *
 * Source
 *   https://docs.peppol.eu/poac/om/pint-om/trn-invoice/rule/PINT-jurisdiction-aligned-rules/
 *     (IBR-003-OM: "OM" and 10 digits; it doesn't mention X)
 *   https://www.lookuptax.com/validate/oman/vat (numbers ending in X)
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/om/vat.py
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const vatRe = /^OM\d{9}[\dX]$/;

// ISO 7064 MOD 11-2
function checkCharacter(digits: string): string {
  const sum = [...digits].reduce(
    (acc, d) => ((acc + parseInt(d, 10)) * 2) % 11,
    0,
  );

  return '0123456789X'[(12 - sum) % 11];
}

const impl: Validator = {
  name: 'Omani VAT Identification Number',
  localName: 'رقم التعريف الضريبي',
  abbreviation: 'VATIN',
  examples: ['OM1100006083', 'OM110000378X'],
  formats: ['OMnnnnnnnnnc'],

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
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!vatRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [, , unknown, serial, check] = strings.splitAt(value, 2, 4, 6, 11);

    if (unknown === '00' && checkCharacter(serial) !== check) {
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
