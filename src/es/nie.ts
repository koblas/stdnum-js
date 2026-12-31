/**
 * NIE (Número de Identificación de Extranjero, Spanish foreigner number).
 *
 * The NIE is an identification number for foreigners. It has 9 characters. The
 * first is X, Y or Z and the last is a check letter.
 *
 * Check digit:
 *
 * The check letter is the last character. Replace the first letter with a
 * digit: X becomes 0, Y becomes 1 and Z becomes 2. With the 7 digits that
 * follow, this makes a number of 8 digits. Divide that number by 23 and take
 * the remainder. The remainder picks the check letter from this row, where 0 is
 * the first letter and 22 is the last:
 *
 *   T R W A G M Y F P D X B N J Z S Q V H L C K E
 *
 * The DNI (es/dni) uses the same row of letters.
 *
 * History:
 *
 * - 2020-11-20, 0.0.2 or earlier (782f53a): Added.
 *
 * Sources:
 *    https://es.wikipedia.org/wiki/N%C3%BAmero_de_identidad_de_extranjero
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import * as dni from './dni';
import { Validator, ValidateReturn } from '../types';

const checkDigits = 'XYZ';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Spanish Foreign Number',
  localName: 'Número de Identificación de Extranjero',
  abbreviation: 'NIE',
  examples: ['X2482300W'],
  formats: ['a-nnnnnnn-a'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 8).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [first, body, check] = strings.splitAt(value, 1, 8);

    if (
      !strings.isdigits(body) ||
      !checkDigits.includes(first) ||
      strings.isdigits(check)
    ) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (dni.calcCheckDigit(`${checkDigits.indexOf(first)}${body}`) !== check) {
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
