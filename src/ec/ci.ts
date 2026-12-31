/**
 * CI (Cédula de identidad, Ecuadorian personal identity code).
 *
 * The Civil Registry gives the number to Ecuadorians and to foreigners who
 * live in Ecuador. No two people have the same number. It is on the identity
 * card, which every Ecuadorian must have from the age of 18.
 *
 * The number has 10 digits. The first 2 digits must be from 01 to 24, or 30 or
 * 50. The third digit must be from 0 to 6. The last digit is a check digit.
 *
 * A person who runs a business has a tax number, the RUC, made of these 10
 * digits followed by 001.
 *
 * Check digit:
 *
 * The last digit, the 10th, is the check digit. Multiply the 1st, 3rd, 5th,
 * 7th and 9th digits by 2. When a result is more than 9, subtract 9 from it.
 * The 2nd, 4th, 6th and 8th digits stay as they are.
 *
 * Add these 9 values. Divide the sum by 10 and take the remainder. Subtract
 * the remainder from 10. The result is the check digit. When the remainder is
 * 0, the check digit is 0.
 *
 * The library checks this in one step: it adds the check digit to the sum, and
 * the total must divide by 10 with no remainder.
 *
 * History:
 *
 * - 2025-01-14, 1.10.7 (edcbc61): Accept the province codes 30 and 50.
 * - 2020-11-22, 0.0.8 (8f056cf): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/ecuador-tin.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

export function validPrefix(value: string): boolean {
  const prefix = parseInt(value.slice(0, 2), 10);
  if ((prefix < 1 || prefix > 24) && !(prefix === 30 || prefix === 50)) {
    // Invalid province
    return false;
  }

  return true;
}

const impl: Validator = {
  name: 'Ecuadorian Personal Identity Code',
  localName: 'Cédula de Identidad',
  abbreviation: 'CI',
  examples: ['1714307103'],
  formats: ['nnnnnnnnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 9).join('-');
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

    if (!validPrefix(value)) {
      // Invalid province
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (parseInt(value[2], 10) > 6) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const digit =
      value
        .split('')
        .map(v => parseInt(v, 10))
        .map((v, idx) => (idx % 2 === 0 ? v * 2 : v))
        .map(v => (v > 9 ? v - 9 : v))
        .reduce((acc, v) => acc + v) % 10;

    if (digit !== 0) {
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
