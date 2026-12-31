/**
 * IČO (Identifikačné číslo organizácie, Slovak organization identifier).
 *
 * The IČO is an 8-digit number that identifies companies, sole traders and
 * public bodies in the Slovak register of legal persons. Leading zeros are part
 * of the number. The last digit is a check digit, calculated as for the Czech
 * IČO: the two countries were one until 1993.
 *
 * No official rule for the check digit is published. A very small number of
 * registered IČOs are reported not to follow it; they are rejected here, as in
 * python-stdnum.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the English name from "Slovak Organisation
 *   Identifier" to "Slovak Organization Identifier".
 * - 2026-12-27, 1.18.0 (#307): Added.
 *
 * Source
 *   https://www.lookuptax.com/validate/slovakia/ico
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sk/ico.py
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./');
}

function checkDigit(front: string): string {
  const sum = weightedSum(front, {
    modulus: 11,
    weights: [8, 7, 6, 5, 4, 3, 2],
  });

  // Remainder 0 gives 1, and remainder 1 gives 0
  return String((11 - sum) % 10);
}

const impl: Validator = {
  name: 'Slovak Organization Identifier',
  localName: 'Identifikačné číslo organizácie',
  abbreviation: 'IČO',
  examples: ['31322832', '00151742'],
  formats: ['nnnnnnnn'],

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
    if (value.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, -1);

    if (checkDigit(front) !== check) {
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
