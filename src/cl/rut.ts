/**
 * RUT (Rol Único Tributario, the Chilean national tax number).
 *
 * The RUT is the same number as the RUN (Rol Único Nacional), the Chilean
 * national identification number. The number has 7 or 8 digits followed by a check
 * digit, which can be the letter K.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Rol Único Tributario " to
 *   "Rol Único Tributario".
 * - 2026-08-01, 1.12.4 (#165): Accept numbers written with their usual
 *   separators (se, cl, uy).
 * - 2026-03-21, 1.11.8 (#148): Correct format() for 8 digit numbers.
 * - 2020-11-10, 0.0.2 or earlier (0d192dc): Added.
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [v, err] = strings.cleanUnicode(input, ' -.');

  if (err) {
    return ['', err];
  }

  if (v.startsWith('CL')) {
    return [v.slice(2), null];
  }

  return [v, null];
}

const impl: Validator = {
  name: 'Chilean National Tax Number',
  localName: 'Rol Único Tributario',
  abbreviation: 'RUT',
  examples: ['125319092', '77272305'],
  formats: ['nn.nnn.nnn-c', 'n.nnn.nnn-c'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    const [a, b, c, d] = strings.splitAt(value, -7, -4, -1);

    return `${a}.${b}.${c}-${d}`;
  },

  /**
   * Check if the number is a valid RUT number.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 8 && value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [front, check] = strings.splitAt(value, value.length - 1);

    if (!strings.isdigits(front)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = weightedSum(front, {
      reverse: true,
      weights: [9, 8, 7, 6, 5, 4, 9, 8, 7],
      modulus: 11,
    });

    const digit = '0123456789K'[sum];

    if (check !== digit) {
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
