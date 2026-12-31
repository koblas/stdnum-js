/**
 * CPF (Cadastro de Pessoas Físicas, Brazilian national identifier).
 *
 * The Cadastro de Pessoas Físicas is the Brazilian identification number
 * assigned to individuals for tax purposes. The number has 11 digits, including
 * two check digits.
 *
 * Check digit:
 *
 * The two check digits are the 10th and 11th digits. Each is calculated the
 * same way, one after the other.
 *
 * For the first check digit, multiply the first 9 digits, from left to right,
 * by the weights 10, 9, 8, 7, 6, 5, 4, 3 and 2. Add the results. Divide the sum
 * by 11 and take the remainder. A remainder of 0 or 1 gives the check digit 0.
 * For any other remainder, the check digit is 11 minus the remainder.
 *
 * For the second check digit, do the same with the first 10 digits, which
 * include the first check digit. The weights are 11, 10, 9, 8, 7, 6, 5, 4, 3
 * and 2.
 *
 * History:
 *
 * - 2025-11-26, 1.11.8 (#142): Correct format(), and make it throw for a number
 *   that does not have 11 digits.
 * - 2020-11-21, 0.0.8 (a8f71bf): Added.
 *
 * Source
 *     https://en.wikipedia.org/wiki/Cadastro_de_Pessoas_Físicas
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

function computeDigit(input: string): number {
  const mlen = input.length + 1;

  const value = input
    .split('')
    .map((v, idx) => parseInt(v, 10) * (mlen - idx))
    .reduce((acc, v) => (acc + v) % 11);

  return value < 2 ? 0 : 11 - value;
}

const impl: Validator = {
  name: 'Brazilian National Identifier',
  localName: 'Cadastro de Pessoas Físicas',
  abbreviation: 'CPF',
  examples: ['39053344705'],
  formats: ['nnn.nnn.nnn-nn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length !== 11) {
      throw new exceptions.InvalidLength('CPF must have 11 digits.');
    }

    const [a, b, c, d] = strings.splitAt(value, 3, 6, 9, 11);

    return `${a}.${b}.${c}-${d}`;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, c1, c2] = strings.splitAt(value, 9, 10);

    const d1 = String(computeDigit(front));
    const d2 = String(computeDigit(value.slice(0, 10)));

    if (d1 !== c1 || d2 !== c2) {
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
