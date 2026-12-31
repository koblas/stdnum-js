/**
 * Kod-e Melli (کد ملی, Iranian national identity code).
 *
 * The code is given to every Iranian citizen and appears on the national
 * identity card. It has 10 digits, written XXX-XXXXXX-X: three for the place of
 * issue, a six-digit serial number and a check digit. Leading zeros are part of
 * the number.
 *
 * Codes that repeat one digit and serial number 000000 are rejected even when the
 * check digit matches, as in python-stdnum. No official source was found for this.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#307): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/National_identification_number#Iran
 *   https://irangaah.ir/what/general/national-id-code-structure
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ir/kodemelli.py
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

function checkDigit(front: string): string {
  const sum = weightedSum(front, {
    modulus: 11,
    weights: [10, 9, 8, 7, 6, 5, 4, 3, 2],
  });

  return String(sum < 2 ? sum : 11 - sum);
}

const impl: Validator = {
  name: 'Iranian National Identity Code',
  localName: 'کد ملی',
  abbreviation: 'KM',
  examples: ['0013017136', '0034425391'],
  formats: ['nnn-nnnnnn-n'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 9).join('-');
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

    const [, serial, check] = strings.splitAt(value, 3, 9);

    if (serial === '000000' || /^(\d)\1+$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (checkDigit(value.slice(0, 9)) !== check) {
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
