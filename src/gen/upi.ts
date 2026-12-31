/**
 * UPI (Unique Product Identifier, ISO 4914).
 *
 * The UPI identifies over-the-counter derivative products. It has 12 characters:
 * the prefix QZ, nine characters that identify the product and a check character
 * (ISO 7064 MOD 31,30). Vowels and the letter Y aren't used.
 *
 * Check digit:
 *
 * The check character is the last character. All 12 characters take part,
 * from left to right. Each character has a value. A digit counts as its own
 * value. The letters count as:
 *
 *   B 10   C 11   D 12   F 13   G 14   H 15   J 16   K 17   L 18   M 19
 *   N 20   P 21   Q 22   R 23   S 24   T 25   V 26   W 27   X 28   Z 29
 *
 * Start with a running value of 15. For each character, do these steps:
 *
 * - If the running value is 0, change it to 30.
 * - Double the running value.
 * - Divide the result by 31 and take the remainder.
 * - Add the value of the character.
 * - Divide the result by 30 and take the remainder. This is the new running
 *   value.
 *
 * The number passes when the running value after the last character is 1.
 *
 * To find the check character, do the steps for the first 11 characters. Then
 * do the first three steps once more. Subtract the result from 31. If that
 * gives 30, use 0. The check character is the one with this value.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#307): Added.
 *
 * Source
 *   https://www.iso.org/standard/80506.html
 *   https://www.anna-dsb.com/upi-/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/upi.py
 */

import * as exceptions from '../exceptions';
import * as strings from '../util/strings';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const ALPHABET = '0123456789BCDFGHJKLMNPQRSTVWXZ';
const MODULUS = ALPHABET.length;

// ISO 7064 MOD 31,30: the whole value, check character included, gives 1
function checksum(value: string): number {
  return [...value].reduce(
    (acc, c) =>
      ((((acc === 0 ? MODULUS : acc) * 2) % (MODULUS + 1)) +
        ALPHABET.indexOf(c)) %
      MODULUS,
    MODULUS / 2,
  );
}

const impl: Validator = {
  name: 'Unique Product Identifier',
  localName: 'Unique Product Identifier',
  abbreviation: 'UPI',
  examples: ['QZK12RNSP6P6', 'QZDXL66WTF3C'],
  formats: ['aacccccccccc'],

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
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if ([...value].some(c => !ALPHABET.includes(c))) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!value.startsWith('QZ')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (checksum(value) !== 1) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
