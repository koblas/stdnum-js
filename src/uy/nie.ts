/**
 * NIE (Número de Identidad de Extranjero, Uruguay Foreigners Identification
 * Number).
 *
 * The number has 9 digits, in two parts:
 *   - 9NNNNNNN: eight digits that hold a unique number.
 *   - D: one digit that is the check digit for the full number.
 *
 * No official source for the check digit rule was found. The validator uses the
 * same rule as for the Cedula.
 *
 * History:
 *
 * - 2026-08-01, 1.12.4 (#165): Accept numbers written with their usual
 *   separators (se, cl, uy).
 * - 2020-12-30, 0.2.3 (d1007da): Added.
 *
 * Source
 *    https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Uruguay-TIN.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.');
}

const impl: Validator = {
  name: 'Uruguayan Foreigners Identification Number',
  localName: 'Número de Identidad de Extranjero',
  abbreviation: 'NIE',
  examples: ['912345670'],
  formats: ['nn.nnn.nnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    const [a, b, c, d] = strings.splitAt(value, 2, 5, 8);

    return `${a}.${b}.${c}-${d}`;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, 8);

    const digit = String(
      (11 -
        weightedSum(front, {
          weights: [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
          modulus: 11,
        })) %
        10,
    );

    if (check !== digit) {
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
