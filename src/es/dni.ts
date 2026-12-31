/**
 * DNI (Documento Nacional de Identidad, Spanish personal identity codes).
 *
 * The DNI is a 9 character number that identifies Spanish citizens. The last
 * character is a check letter.
 *
 * Since 2010, foreign nationals are issued an NIE (Número de Identificación de
 * Extranjeros, Foreigner's Identity Number) instead.
 *
 * Check digit:
 *
 * The check letter is the last character. A DNI that starts with a digit uses
 * its first 8 digits. A DNI that starts with K, L or M uses the 7 digits after
 * that letter.
 *
 * Read those digits as one number. Divide the number by 23 and take the
 * remainder. The remainder gives the check letter from this table:
 *
 *    0 T    1 R    2 W    3 A    4 G    5 M    6 Y    7 F
 *    8 P    9 D   10 X   11 B   12 N   13 J   14 Z   15 S
 *   16 Q   17 V   18 H   19 L   20 C   21 K   22 E
 *
 * History:
 *
 * - 2026-12-28, 1.18.2 (#329): Change the English name from "Spanish Personal
 *   Identify Code" to "Spanish Personal Identity Code".
 * - 2026-11-08, 1.15.0 (#200): Verify the check letter of K, L and M numbers.
 * - 2023-06-25, 1.6.0 (f602fa7): Accept numbers that start with K, L or M.
 * - 2020-11-20, 0.0.2 or earlier (782f53a): Added.
 *
 * Sources:
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/SPAIN-TIN.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

const checkDigits = 'TRWAGMYFPDXBNJZSQVHLCKE';

export function calcCheckDigit(value: string): string {
  return checkDigits[parseInt(value.slice(0, 8), 10) % 23];
}

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Spanish Personal Identity Code',
  localName: 'Documento Nacional de Identidad',
  abbreviation: 'DNI',
  examples: ['54362315K', 'K1234567L'],
  formats: ['cnnnnnnn-a'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 8).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [body, check] = strings.splitAt(value, 8);

    if ('KLM'.includes(body[0]) && strings.isdigits(body.substring(1))) {
      // K: Spanish citizens younger than 14, L: Spanish citizens living
      // abroad without a DNI, M: foreigners without an NIE. These use the
      // DNI check letter on the 7 digits after the prefix (as es/nif does).
      if (calcCheckDigit(body.substring(1)) !== check) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else if (!strings.isdigits(body)) {
      // Not all digits in the body, it's not valid
      return { isValid: false, error: new exceptions.InvalidComponent() };
    } else if (calcCheckDigit(body) !== check) {
      // Check the checksum on a non-[KLM] person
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
