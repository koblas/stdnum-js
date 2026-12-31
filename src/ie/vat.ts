/**
 * VAT (Irish tax reference number).
 *
 * The Irish VAT number has 8 or 9 characters. The number has one of three
 * shapes:
 *
 * - 7 digits and 1 letter (optionally followed by a W for married women)
 * - 7 digits and 2 letters
 * - 6 digits and 2 letters or symbols (in second and last position)
 *
 * Check digit:
 *
 * The 8th character is the check letter. It is found from a sum. Divide the
 * sum by 23 and take the remainder. The remainder gives the check letter: 0 is
 * W, 1 is A, 2 is B, and so on to 22, which is V.
 *
 * The sum depends on the form of the number.
 *
 * When the first 7 characters are all digits, multiply them by the weights 8,
 * 7, 6, 5, 4, 3, 2 and add the results. When the number has a 9th character,
 * that letter also takes part. It counts as its place in the same list: W is
 * 0, A is 1, and so on to V, which is 22. Multiply that value by 9 and add it
 * to the sum.
 *
 * When the 2nd character is a letter, + or *, the number has the older form.
 * Multiply the 3rd to 7th characters, which are digits, by the weights 7, 6,
 * 5, 4, 3. Multiply the 1st character, also a digit, by 2. Add the results. The
 * 2nd character does not take part. A 9th character, if there is one, does not
 * take part in this form.
 *
 * History:
 *
 * - 2021-03-19, 0.2.14 (72e4eae): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ', 'IE');
}

const ALPHABET = 'WABCDEFGHIJKLMNOPQRSTUV';

export function calcCheckDigit(valueIn: string): string {
  const value = valueIn.padStart(7, '0');
  const d1 = value
    .slice(0, 7)
    .split('')
    .reduce((acc, vv, idx) => {
      const v = Number.parseInt(vv, 10);

      return acc + (8 - idx) * v;
    }, 0);

  const d2 = value.length === 8 ? 9 * ALPHABET.indexOf(value[7]) : 0;

  return ALPHABET[(d1 + d2) % 23];
}

const impl: Validator = {
  name: 'Irish VAT Number',
  localName: 'Cáin Bhreisluacha',
  abbreviation: 'CBL',
  examples: ['6433435OA', '6433435F', '8D79739I'],
  formats: ['ncnnnnnaa', 'ncnnnnna'],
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
    if (value.length !== 8 && value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value[0]) || !strings.isdigits(value.slice(2, 7))) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    const [front, end] = strings.splitAt(value, 7);
    if (!end.split('').every(v => ALPHABET.includes(v))) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (strings.isdigits(front)) {
      // 7 digits followed by 1 or 2 letters
      if (value[7] !== calcCheckDigit(`${front}${value.slice(8)}`)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else if ('ABCDEFGHIJKLMNOPQRSTUVWXYZ+*'.includes(value[1])) {
      // old system, second character is number
      if (value[7] !== calcCheckDigit(`${value.slice(2, 7)}${value[0]}`)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
