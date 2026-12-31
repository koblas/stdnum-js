/**
 * RNC (Registro Nacional del Contribuyente, Dominican Republic tax number).
 *
 * The RNC is the Dominican Republic taxpayer registration number for
 * institutions. The number has 9 digits, and the last one is a check digit.
 * Some numbers were issued that do not match it. Those are accepted from a list
 * copied from python-stdnum.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#222): Accept numbers issued with a non-matching check
 *   digit.
 * - 2020-12-04, 0.0.9 (a3561de): Added.
 *
 * Source
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/rnc.py
 *
 * TAX ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';
import { RNC_WHITELIST } from './rnc-whitelist';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Dominican Republic Tax Number',
  localName: 'Registro Nacional del Contribuyente',
  abbreviation: 'RNC',
  examples: ['101850043'],
  formats: ['n-nn-nnnnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 3, -1).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (RNC_WHITELIST.has(value)) {
      return {
        isValid: true,
        compact: value,
        isIndividual: false,
        isCompany: true,
      };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [front, check] = strings.splitAt(value, 8);

    const sum = weightedSum(front, {
      weights: [7, 9, 8, 6, 5, 4, 3, 2],
      modulus: 11,
    });

    if (String(((10 - sum) % 9) + 1) !== check) {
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
