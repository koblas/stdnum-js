/**
 * UPN (Unique Pupil Number).
 *
 * The number identifies a pupil in a state school in England or Wales. It has
 * 13 characters: a check letter, the local authority (3 digits), the school (4),
 * the year in which the school year began (2) and a serial number (3). In a
 * temporary number the last character is a letter. I, O and S are never used.
 *
 * The local authority isn't checked against a list. This differs from
 * python-stdnum, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#315): Added.
 *
 * Source
 *   https://www.gov.uk/government/publications/unique-pupil-numbers
 *     (UPN guide, section 6 and annex A)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

// A = 0 to Z = 22. The digits follow at 23, so modulo 23 they keep their value
const ALPHABET = 'ABCDEFGHJKLMNPQRTUVWXYZ0123456789';

const impl: Validator = {
  name: 'Unique Pupil Number',
  localName: 'Unique Pupil Number',
  abbreviation: 'UPN',
  examples: ['H801200001001', 'X00180001701A'],
  formats: ['annnnnnnnnnnc'],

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
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[A-HJ-NP-RT-Z]\d{11}[0-9A-HJ-NP-RT-Z]$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const sum = weightedSum(value.slice(1), {
      alphabet: ALPHABET,
      weights: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
      modulus: 23,
    });

    if (ALPHABET[sum] !== value[0]) {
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
