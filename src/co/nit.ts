/**
 * NIT (Número de Identificación Tributaria, Colombian tax number).
 *
 * The Tax Identification Number (NIT) is a unique Colombian number. The DIAN
 * (Dirección de Impuestos y Aduanas Nacionales de Colombia) assigns it when the
 * entity is registered in the RUT (Registro Único Tributario).
 *
 * History:
 *
 * - 2026-12-28, 1.18.2 (#325): Don't throw a TypeError when formatting an empty
 *   value.
 * - 2026-11-26, 1.17.5 (#274): Group format() digits from the right and keep a
 *   single check digit.
 * - 2020-08-31, 0.0.2 or earlier (22eac27): Added.
 *
 * Sources:
 *   https://es.wikipedia.org/wiki/N%C3%BAmero_de_Identificaci%C3%B3n_Tributaria
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ',.- ');
}

const impl: Validator = {
  name: 'Colombian Tax Identification Number',
  localName: 'Número de Identificación Tributaria',
  abbreviation: 'NIT',
  examples: ['2131234321', '10184648519'],
  formats: ['n.nnn.nnn-n', 'nn.nnn.nnn-n', 'nnn.nnn.nnn-n', 'n.nnn.nnn.nnn-n'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value.toLocaleUpperCase();
  },

  format(input: string): string {
    const [value] = clean(input);

    // Too short to have both a number and a check digit
    if (value.length < 2) {
      return value;
    }

    const [front, check] = strings.splitAt(value, -1);

    // Group the digits before the check digit in threes, from the right
    const groups = [];
    for (let end = front.length; end > 0; end -= 3) {
      groups.push(front.slice(Math.max(0, end - 3), end));
    }

    return `${groups.reverse().join('.')}-${check}`;
  },

  /**
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length < 8 || value.length > 16) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, -1);
    const sum = weightedSum(front, {
      weights: [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71],
      reverse: true,
      modulus: 11,
    });

    const digit = '01987654321'[sum];
    if (check !== digit) {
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
