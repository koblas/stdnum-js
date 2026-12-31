/**
 * PVM (Pridėtinės vertės mokesčio mokėtojo kodas, Lithuanian VAT number).
 *
 * The PVM is used for VAT purposes in Lithuania. It has 9 digits (for legal
 * entities) or 12 digits (for temporarily registered taxpayers). This module
 * does not check the format of Lithuanian personal codes (Asmens kodas).
 *
 * Check digit:
 *
 * The check digit is the last digit. It is calculated from all the digits
 * before it: 8 digits in a 9-digit number, 11 digits in a 12-digit number.
 *
 * Multiply each of those digits by its weight, from left to right. For a
 * 9-digit number the weights are 1, 2, 3, 4, 5, 6, 7, 8. For a 12-digit number
 * the weights are 1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2. Add the products. Divide the
 * sum by 11 and take the remainder. A remainder from 0 to 9 is the check digit.
 *
 * A remainder of 10 needs a second pass with other weights. For a 9-digit
 * number they are 3, 4, 5, 6, 7, 8, 9, 1. For a 12-digit number they are 3, 4,
 * 5, 6, 7, 8, 9, 1, 2, 3, 4. A remainder from 0 to 9 is the check digit. If the
 * remainder is 10 again, the check digit is 0.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Pridėtinės Vertės Mokestis
 *   Mokėtojo Kodas" to "Pridėtinės Vertės Mokesčio Mokėtojo Kodas".
 * - 2021-03-24, 0.2.14 (8cac9a8): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { ikCheck } from '../ee/ik';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'LT');
}

const impl: Validator = {
  name: 'Lithuanian VAT Number',
  localName: 'Pridėtinės Vertės Mokesčio Mokėtojo Kodas',
  abbreviation: 'PVM Kodas',
  examples: ['119511515', '100001919017'],
  formats: ['nnnnnnnnn', 'nnnnnnnnnnnn'],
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
    if (value.length !== 9 && value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length === 9 && value[7] !== '1') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (value.length === 12 && value[10] !== '1') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!ikCheck(value)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
