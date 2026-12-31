/**
 * VÖEN (Vergi identifikasiya nömrəsi, Azerbaijani Tax Identification Number).
 *
 * The number has 10 digits. The first two digits are the code of the
 * territorial administrative unit. Then come a six digit serial number and a
 * check digit. The final digit is the legal status: 1 for legal persons, 2 for
 * natural persons. A 9 digit number is taken to have lost its leading 0, as
 * python-stdnum does.
 *
 * Check digit:
 *
 * The check digit is the 9th digit of the 10 digit number. Multiply the first
 * 8 digits, from left to right, by the weights 4, 1, 8, 6, 2, 7, 5, 3. Add the
 * products. Divide the sum by 11 and take the remainder. The remainder is the
 * check digit. A number with a remainder of 10 is never valid.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#226): Restore a dropped leading zero on 9-digit
 *   numbers.
 * - 2026-11-10, 1.16.0 (#213): Verify the VÖEN check digit.
 * - 2021-02-04, 0.2.8 (9018bc1): Added.
 *
 * Source
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Azerbaijan-TIN.pdf
 *   https://www.currentschoolnews.com/az/articles/tax-identification-number-application/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/az/voen.py (check digit weights)
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -');

  // A leading 0 is sometimes left out
  return [value.length === 9 ? `0${value}` : value, err];
}

const impl: Validator = {
  name: 'Azerbaijani Tax Identification Number',
  localName: 'Vergi Identifikasiya Nömrəsi',
  abbreviation: 'VÖEN',
  examples: ['1231231261'],
  formats: ['nnnnnnnnnn'],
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
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const last = value[9];
    if (!['1', '2'].includes(last)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // A sum of 10 has no valid check digit
    const sum = weightedSum(value.slice(0, 8), {
      weights: [4, 1, 8, 6, 2, 7, 5, 3],
      modulus: 11,
    });
    if (String(sum) !== value[8]) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: last === '2',
      isCompany: last === '1',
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
