/**
 * CI (Cédula de Identidad, Uruguayan identity card number).
 *
 * The national office of civil identification (DNIC) issues the number with
 * the identity card. A person who has no business tax number (RUT) also uses
 * it as a tax number.
 *
 * The number has 8 digits: 7 digits and then a check digit.
 *
 * History:
 *
 * - 2026-08-01, 1.12.4 (#165): Accept numbers written with their usual
 *   separators (se, cl, uy).
 * - 2020-12-30, 0.2.3 (d1007da): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/uruguay-tin.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/.');
}

const impl: Validator = {
  name: 'Uruguayan Identity Card Number',
  localName: 'Cédula de Identidad',
  abbreviation: 'CI',
  examples: ['12345672'],
  formats: ['n.nnn.nnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  // 9dddddddd
  // 123456789

  format(input: string): string {
    const [value] = clean(input);

    const [a, b, c, d] = strings.splitAt(value, 1, 4, 7);

    return `${a}.${b}.${c}-${d}`;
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

    const [front, check] = strings.splitAt(value, 7);

    const sum = weightedSum(front, {
      weights: [2, 9, 8, 7, 6, 3, 4],
      modulus: 10,
    });

    if (check !== String((10 - sum) % 10)) {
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
