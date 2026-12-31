/**
 * VKN (Vergi Kimlik Numarası, Turkish tax identification number).
 *
 * The Vergi Kimlik Numarası is the Turkish tax identification number for
 * businesses. Foreigners who have no Turkish number for foreigners also get one.
 * The number has 10 digits. The first three come from the name of the company or
 * person. They don't show which of the two the holder is.
 *
 * Check digit:
 *
 * The check digit is the last of the 10 digits. Each of the first 9 digits is
 * changed in two steps, and each has its own number to add and to multiply by:
 *
 *   Position:  1    2    3    4   5   6   7  8  9
 *   Add:       9    8    7    6   5   4   3  2  1
 *   Multiply:  512  256  128  64  32  16  8  4  2
 *
 * First add the number in the "Add" row to the digit and keep only the last
 * digit of the result. When this gives 0, the value for the position is 0.
 * Otherwise multiply it by the number in the "Multiply" row, divide by 9 and
 * take the remainder. A remainder of 0 counts as 9. This is the value for the
 * position.
 *
 * Add the 9 values. Divide the sum by 10 and take the remainder. Subtract the
 * remainder from 10. The result is the check digit. A result of 10 gives the
 * check digit 0.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2021-03-31, 0.3.0 (d7c3dda): Added.
 *
 * Source:
 *    https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/turkiye-tin.pdf
 *    https://www.turkiye.gov.tr/gib-intvrg-vergi-kimlik-numarasi-dogrulama
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '');
}

const impl: Validator = {
  name: 'Turkish Tax Identification Number',
  localName: 'Vergi Kimlik Numarası',
  abbreviation: 'VKN',
  examples: ['4540536920'],
  formats: ['nnnnnnnnnn'],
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
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, -1);

    const sum = front
      .split('')
      .map((v, i) => (parseInt(v, 10) + 9 - i) % 10)
      .map((v, i) => {
        if (v === 0) {
          return v;
        }

        return (v * 2 ** (9 - i)) % 9 || 9;
      })
      .reduce((acc, v) => (acc + v) % 10);

    // (acc, v, idx) => acc + (v === 9 ? v : (v * 2 ** (9 - idx)) % 9),
    // 10,
    // );

    if (String((10 - sum) % 10) !== check) {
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
