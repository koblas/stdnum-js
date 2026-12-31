/**
 * ID za DDV (Davčna številka, Slovenian VAT number).
 *
 * The DDV number (Davčna številka) is used for VAT (DDV, Davek na dodano
 * vrednost). It has 8 digits, and the last is a check digit. It is the tax number
 * of both people and legal entities, and doesn't show which.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-11-10, 1.16.0 (#247): Reject a leading 0 and check value 11.
 * - 2021-03-31, 0.3.0 (e9f6009): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/slovenia-tin.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'SI');
}

const impl: Validator = {
  name: 'Slovenian VAT Number',
  localName: 'Identifikacijska številka za DDV',
  abbreviation: 'ID za DDV',
  examples: ['50223054'],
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
    if (!strings.isdigits(value) || value[0] === '0') {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, -1);

    const sum =
      11 -
      weightedSum(front, {
        weights: [8, 7, 6, 5, 4, 3, 2, 1],
        modulus: 11,
      });

    // A sum of 0 (check value 11) has no valid check digit; 10 becomes 0
    if (sum === 11 || String(sum % 10) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
