/**
 * T.C. Kimlik No. (Turkish personal identification number).
 *
 * The Turkish Identification Number (Türkiye Cumhuriyeti Kimlik Numarası) is a
 * unique personal identification number assigned to every citizen of Turkey.
 * The number has 11 digits, and the last two are check digits.
 *
 * Check digit:
 *
 * The 10th and the 11th digit are the check digits. Both are worked out from
 * the first 9 digits.
 *
 * For the 10th digit, multiply the 1st, 3rd, 5th, 7th and 9th digit by 3.
 * Leave the 2nd, 4th, 6th and 8th digit as they are. Add the 9 results. Divide
 * the sum by 10 and take the remainder. A remainder of 0 gives the check digit
 * 0. For any other remainder, the check digit is 10 minus the remainder.
 *
 * For the 11th digit, add the first 9 digits and the 10th digit. Divide the
 * sum by 10. The remainder is the check digit.
 *
 * History:
 *
 * - 2026-12-31 (#357): Change the English name from "Turkish Identificatio
 *   Number" to "Turkish Identification Number".
 * - 2023-04-04, 1.4.12 (a3a1e79): Accept numbers whose second to last digit is
 *   0.
 * - 2021-03-31, 0.3.0 (d7c3dda): Added.
 *
 * Source:
 *   https://en.wikipedia.org/wiki/Turkish_Identification_Number
 *   https://tckimlik.nvi.gov.tr/
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '');
}

const impl: Validator = {
  name: 'Turkish Identification Number',
  localName: 'Türkiye Cumhuriyeti Kimlik Numarası',
  abbreviation: 'T.C. Kimlik No.',
  examples: ['17291716060'],
  formats: ['nnnnnnnnnnn'],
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
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value) || value[0] === '0') {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, -2);

    const sum1 =
      (10 -
        weightedSum(front, {
          weights: [3, 1],
          modulus: 10,
        })) %
      10;
    const sum2 =
      (sum1 +
        weightedSum(front, {
          weights: [1],
          modulus: 10,
        })) %
      10;

    if (`${sum1}${sum2}` !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
      isCompany: false,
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
