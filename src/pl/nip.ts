/**
 * NIP (Numer Identyfikacji Podatkowej, Polish VAT number).
 *
 * The NIP (Numer Identyfikacji Podatkowej) has 10 digits and includes a check
 * digit based on a weighted sum. Companies have one, and so do people who run a
 * business. The number doesn't show which.
 *
 * Check digit:
 *
 * The last digit, the 10th, is the check digit. Multiply the first 9 digits by
 * the weights 6, 5, 7, 2, 3, 4, 5, 6, 7 and add the results. Divide the sum by
 * 11 and take the remainder. The remainder is the check digit.
 *
 * When the remainder is 10, no check digit fits. Such a number is never valid.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2021-03-29, 0.3.0 (93fa925): Added.
 *
 * Source
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Poland-TIN.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'PL');
}

const impl: Validator = {
  name: 'Polish VAT Number',
  localName: 'Numer Identyfikacji Podatkowej',
  abbreviation: 'NIP',
  examples: ['8567346215'],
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

    const sum = weightedSum(value, {
      weights: [6, 5, 7, 2, 3, 4, 5, 6, 7, -1],
      modulus: 11,
    });

    if (sum !== 0) {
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
