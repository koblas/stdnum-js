/**
 * CUI (Cédula Única de Identidad, Peruvian Personal Identification Card).
 *
 * The Cédula Única de Identidad is the unique identifier for a person. It
 * appears on the Documento Nacional de Identidad (DNI), the national identity
 * document of Peru. The number has 8 digits and an optional extra check digit.
 *
 * Check digit:
 *
 * A number with 8 digits has no check digit. In a number with 9 characters,
 * the check character is the last one. It can be a digit or a letter. Multiply
 * the 8 digits, from left to right, by the weights 3, 2, 7, 6, 5, 4, 3, 2. Add
 * the products. Divide the sum by 11 and take the remainder. The remainder
 * gives a digit and a letter, and the check character can be either of them:
 *
 *   Remainder  0  1  2  3  4  5  6  7  8  9  10
 *   Digit      6  5  4  3  2  1  1  0  9  8  7
 *   Letter     K  J  I  H  G  F  E  D  C  B  A
 *
 * History:
 *
 * - 2026-11-08, 1.14.0 (#162): Allow a letter as the optional check digit.
 * - 2021-11-20, 1.2.1 or earlier (0fbeccd): Added.
 * - 2020-11-22, 0.0.9 (6525a85): Added.
 *
 * Source
 *    https://www.gob.pe/235-documento-nacional-de-identidad-dni
 *    https://es.wikipedia.org/wiki/Documento_Nacional_de_Identidad_(Perú)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Peruvian Personal Identification Card',
  localName: 'Cédula Única de Identidad',
  abbreviation: 'CUI',
  examples: ['101174102', '10812543H'],
  formats: ['nnnnnnnn-c', 'nnnnnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length === 9) {
      return strings.splitAt(value, 8).join('-');
    }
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
    if (!strings.isdigits(value.substring(0, 8))) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length === 9) {
      const [front, check] = strings.splitAt(value, 8);
      const sum = weightedSum(front, {
        weights: [3, 2, 7, 6, 5, 4, 3, 2],
        modulus: 11,
      });

      const digits = ['65432110987'[sum], 'KJIHGFEDCBA'[sum]];

      if (!digits.includes(check)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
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
