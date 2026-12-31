/**
 * RUC number (Registro Único de Contribuyentes, Paraguay tax number).
 *
 * The Registro Único de Contribuyentes (RUC) is the unique taxpayer registry.
 * It keeps identification numbers for all persons (national or foreign) and
 * legal entities in Paraguay.
 *
 * The RUC number for legal entities has 8 digits starting after 80000000.
 * Numbers for residents and foreigners have up to 9 digits. The last digit is a
 * check digit.
 *
 * Check digit:
 *
 * The check digit is the last digit. It is calculated from all the digits
 * before it. Start with the digit next to the check digit and move to the
 * left. Multiply the first digit by 2, the next by 3, the next by 4, and so
 * on. The weight goes up by 1 for each digit and does not start over.
 *
 * Add the products. Divide the sum by 11 and take the remainder. Subtract the
 * remainder from 11. A result from 1 to 9 is the check digit. A result of 10 or
 * 11 gives the check digit 0.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Registro Único del
 *   Contribuyentes" to "Registro Único de Contribuyentes".
 * - 2026-11-08, 1.13.1 (#194): Accept check digit 0.
 * - 2020-09-24, 0.0.2 or earlier (c8dcba3): Added.
 *
 * Sources:
 *   https://www.ruc.com.py/
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Paraguay Tax Number',
  localName: 'Registro Único de Contribuyentes',
  abbreviation: 'RUC',
  examples: ['800280610', '87654326', '26603'],
  formats: ['nnnnnnnn-n', 'nnnnnnn-n', 'nnnn-n', 'nnnnnn-n', 'nnnnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return `${value.slice(0, value.length - 1)}-${value.slice(value.length - 1)}`;
  },

  /**
   * Check if the number is a valid RUC.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length < 5 || value.length > 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, value.length - 1);

    const sum = front
      .split('')
      .reverse()
      .map(x => parseInt(x, 10))
      .reduce((acc, digit, idx) => acc + digit * (idx + 2), 0);

    const digit = String(((11 - (sum % 11)) % 11) % 10);

    if (check !== digit) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: parseInt(front, 10) < 80000000,
      isCompany: front.length === 8 && parseInt(front, 10) > 80000000,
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
