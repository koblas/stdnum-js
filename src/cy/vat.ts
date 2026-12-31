/**
 * Αριθμός Εγγραφής Φ.Π.Α. (Cypriot VAT number).
 *
 * The Cypriot Αριθμός Εγγραφής Φ.Π.Α. (VAT) number has 9 characters. The last
 * one is a letter and is the check digit.
 *
 * Check digit:
 *
 * The check character is the last character, a letter. It is calculated from
 * the first 8 digits. Count the positions from the left, starting at 1. The
 * digits in positions 2, 4, 6 and 8 are used as they are. Each digit in
 * positions 1, 3, 5 and 7 is replaced by a value from this table:
 *
 *   digit  0  1  2  3  4  5   6   7   8   9
 *   value  1  0  5  7  9  13  15  17  19  21
 *
 * Add the 8 results. Divide the sum by 26 and take the remainder. The
 * remainder gives the letter: 0 is A, 1 is B, 2 is C, and so on to 25, which is
 * Z.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#251): Reject numbers starting with 12.
 * - 2021-01-01, 0.2.4 (7600c98): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const weights: Record<string, number> = {
  '0': 1,
  '1': 0,
  '2': 5,
  '3': 7,
  '4': 9,
  '5': 13,
  '6': 15,
  '7': 17,
  '8': 19,
  '9': 21,
};

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -');

  if (err !== null) {
    return [value, err];
  }
  if (value.startsWith('CY')) {
    return [value.slice(2), null];
  }

  return [value, null];
}

const impl: Validator = {
  name: 'Cypriot VAT Number',
  localName: 'Αριθμός Εγγραφής Φ.Π.Α.',
  abbreviation: 'ΦΠΑ',
  examples: ['10259033P'],
  formats: ['nnnnnnnna'],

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
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    const [front, check] = strings.splitAt(value, -1);
    if (!strings.isdigits(front)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!alphabet.includes(check)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    // Numbers starting with 12 are not issued (as python-stdnum)
    if (front.startsWith('12')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = front
      .split('')
      .map(v => parseInt(v, 10))
      .reduce((acc, v, idx) => acc + (idx % 2 === 0 ? weights[v] : v), 0);

    if (alphabet[sum % 26] !== check) {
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
