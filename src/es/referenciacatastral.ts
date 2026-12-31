/**
 * Referencia catastral (Spanish property number).
 *
 * The number identifies a property in the Spanish land registry. It has 20
 * characters: 14 for the plot, 4 for the property on that plot and two check
 * letters. What the first 14 mean depends on the kind of property, and isn't
 * checked. They can include the letter Ñ.
 *
 * Check digit:
 *
 * The two check letters are the 19th and 20th characters. Each is found from
 * 11 characters:
 *
 * - The first check letter uses characters 1 to 7, followed by characters 15
 *   to 18.
 * - The second check letter uses characters 8 to 14, followed by characters 15
 *   to 18.
 *
 * A digit counts as its own value. A letter counts as its place in the Spanish
 * alphabet of 27 letters: A is 1, B is 2, and so on to N, which is 14. Ñ is
 * 15, O is 16, and so on to Z, which is 27.
 *
 * Multiply the 11 values, from left to right, by these weights:
 *
 *   13, 15, 12, 5, 4, 17, 9, 21, 3, 7, 1
 *
 * Add the results. Divide the sum by 23 and take the remainder. The remainder
 * gives the check letter:
 *
 *    0 M   1 Q   2 W   3 E   4 R   5 T   6 Y   7 U   8 I   9 O  10 P  11 A
 *   12 S  13 D  14 F  15 G  16 H  17 J  18 K  19 L  20 B  21 Z  22 X
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#316): Added.
 *
 * Source
 *   https://www.catastro.hacienda.gob.es/es-ES/referencia_catastral.html
 *   https://trellat.es/validar-la-referencia-catastral-en-javascript/
 *     (check letters)
 *
 * OTHER
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const WEIGHTS = [13, 15, 12, 5, 4, 17, 9, 21, 3, 7, 1];

// Digits count as themselves, and letters from A = 1 to Z = 27
function checkLetter(part: string): string {
  const sum = [...part].reduce((acc, c, idx) => {
    const n = strings.isdigits(c) ? Number(c) : ALPHABET.indexOf(c) + 1;

    return acc + n * WEIGHTS[idx];
  }, 0);

  return 'MQWERTYUIOPASDFGHJKLBZX'[sum % 23];
}

const impl: Validator = {
  name: 'Spanish Property Number',
  localName: 'Referencia catastral',
  abbreviation: 'Referencia catastral',
  examples: ['9872023VH5797S0001WX'],
  formats: ['ccccccc ccccccc cccc aa'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 7, 14, 18).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 20) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[0-9A-ZÑ]{18}[A-Z]{2}$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [first, second, property, check] = strings.splitAt(value, 7, 14, 18);

    if (
      checkLetter(first + property) + checkLetter(second + property) !==
      check
    ) {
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
