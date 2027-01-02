/**
 * NIF (Número de Identificación Fiscal, Spanish VAT number).
 *
 * The Spanish VAT number has 9 characters. The first, the last or both can be
 * letters.
 *
 * The number is one of three kinds:
 *
 * - a DNI (Documento Nacional de Identidad, for Spaniards)
 * - a NIE (Número de Identificación de Extranjero, for foreigners)
 * - a CIF (Código de Identificación Fiscal, for legal entities and others)
 *
 * Check digit:
 *
 * The last character is the check digit or check letter. The first character
 * decides how it is calculated.
 *
 * - A digit: the number is a DNI. Read the first 8 digits as one number.
 * - K, L or M: read the 7 digits after the letter as one number.
 * - X, Y or Z: the number is a NIE. Replace X with 0, Y with 1 or Z with 2, and
 *   read the result and the next 7 digits as one number.
 * - Any other letter: the number is a CIF, which has its own calculation below.
 *
 * In the first three cases, divide the number by 23 and take the remainder. The
 * remainder picks the check letter from this row, where 0 is the first letter
 * and 22 is the last:
 *
 *   T R W A G M Y F P D X B N J Z S Q V H L C K E
 *
 * For a CIF, take the 7 digits after the letter. Double the 1st, 3rd, 5th and
 * 7th of them. When a result has two digits, add them together. Add these
 * results and the other three digits. Divide the sum by 10 and take the
 * remainder. Subtract the remainder from 10, and use 0 when that gives 10. The
 * result is the check digit. It can also be written as a letter: J for 0, A for
 * 1, B for 2, and so on to I for 9.
 *
 * History:
 *
 * - 2027-01-02: Format a company number as B-5837843-1 and a K, L or M number
 *   as M1234567-L.
 * - 2027-01-02: Format a DNI as 54362315-K and a NIE as X-5253868-R.
 * - 2026-11-10, 1.16.0 (#244): Require digits in K, L and M numbers.
 * - 2020-11-20, 0.0.2 or earlier (782f53a): Added.
 *
 * VAT (PERSON/ENTITY)
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import * as nie from './nie';
import * as dni from './dni';
import * as cif from './cif';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -./');

  if (err) {
    return [value, err];
  }
  if (value.startsWith('ES')) {
    return [value.slice(2), null];
  }

  return [value, null];
}

const impl: Validator = {
  name: 'Spanish VAT Number',
  localName: 'Número de Identificación Fiscal',
  abbreviation: 'NIF',
  examples: ['B58378431', '54362315K', 'X5253868R'],
  formats: ['nnnnnnnn-a', 'a-nnnnnnn-a', 'annnnnnn-a', 'a-nnnnnnn-c'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    // Each kind of number is written the way its own validator writes it. A
    // K, L or M number is checked and written like a DNI
    if (/^[\dKLM]/.test(value)) {
      return dni.format(value);
    }
    if (/^[XYZ]/.test(value)) {
      return nie.format(value);
    }

    return cif.format(value);
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if ('KLM'.includes(value[0])) {
      // K: Spanish younger than 14 year old
      // L: Spanish living outside Spain without DNI
      // M: granted the tax to foreigners who have no NIE
      // these use the old checkdigit algorithm (the DNI one)
      if (!strings.isdigits(value.slice(1, -1))) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
      if (value[value.length - 1] !== dni.calcCheckDigit(value.slice(1))) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }
    if (strings.isdigits(value[0])) {
      // Natural resident (DNI)
      return dni.validate(value);
    }
    if ('XYZ'.includes(value[0])) {
      // Foreign natural person (NIE)
      return nie.validate(value);
    }

    // Otherwise it has to be a (CIF)
    return cif.validate(value);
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
