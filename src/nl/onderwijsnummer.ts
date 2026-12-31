/**
 * Onderwijsnummer (the Dutch student identification number).
 *
 * The onderwijsnummer (education number) is very similar to the BSN (Dutch
 * citizen identification number), but it is for students without a BSN. Its
 * check digit works in a similar way to the check digit of the BSN.
 *
 * Check digit:
 *
 * The check digit is the last of the 9 digits. Multiply the first 8 digits,
 * from left to right, by the weights 9, 8, 7, 6, 5, 4, 3, 2. Add the products
 * and subtract the last digit. Divide the result by 11 and take the remainder.
 * The number is valid when the remainder is 5.
 *
 * History:
 *
 * - 2022-07-05, 1.4.2 (35b0111): Stop padding a short number with zeros to 9
 *   digits.
 * - 2021-03-28, 0.3.0 (6167700): Added.
 *
 * Source:
 *   https://nl.wikipedia.org/wiki/Onderwijsnummer
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Dutch Student Identification Number',
  localName: 'Onderwijsnummer',
  examples: ['101222331'],
  formats: ['nnnn.nn.nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 4, 6).join('.');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value.slice(0, 2) !== '10') {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const sum = weightedSum(value, {
      weights: [9, 8, 7, 6, 5, 4, 3, 2, -1],
      modulus: 10000,
    });

    if (sum % 11 !== 5) {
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
