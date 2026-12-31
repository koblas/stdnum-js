/**
 * ACN (Australian Company Number).
 *
 * The Australian Company Number (ACN) is a company identifier issued by the
 * Australian Securities and Investments Commission.
 *
 * Check digit:
 *
 * The check digit is the last of the 9 digits. Multiply the first 8 digits,
 * from left to right, by the weights 8, 7, 6, 5, 4, 3, 2 and 1. Add the
 * results. Divide the sum by 10 and take the remainder. Subtract the remainder
 * from 10. The result is the check digit. A result of 10 gives the check digit
 * 0.
 *
 * History:
 *
 * - 2020-12-29, 0.1.7 (c125532): Added.
 *
 * Source:
 *    https://en.wikipedia.org/wiki/Australian_Company_Number
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Australian Company Number',
  localName: 'Company Number',
  abbreviation: 'ACN',
  examples: ['004085616'],
  formats: ['nnn nnn nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 6).join(' ');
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

    const [front, check] = strings.splitAt(value, -1);

    const sum = weightedSum(front, {
      weights: [-8, -7, -6, -5, -4, -3, -2, -1],
      modulus: 10,
    });

    if (String(sum) !== check) {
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
