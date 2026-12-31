/**
 * VAT (Идентификационен номер по ДДС, Bulgarian VAT number).
 *
 * The Bulgarian VAT (Данък върху добавената стойност) number has either 9
 * digits (for legal entities) or 10 digits (for physical persons, foreigners
 * and others). A 9-digit number has a check digit. Since 2024, a 10-digit
 * number is an official number issued by the National Revenue Agency. The
 * agency publishes no check digit algorithm for it, so only its length is
 * checked.
 *
 * Check digit:
 *
 * Only a 9-digit number has a check digit. It is the last digit. It is
 * calculated from the first 8 digits.
 *
 * Multiply each of the first 8 digits by its weight, from left to right. The
 * weights are 1, 2, 3, 4, 5, 6, 7, 8. Add the products. Divide the sum by 11
 * and take the remainder. A remainder from 0 to 9 is the check digit.
 *
 * A remainder of 10 needs a second pass. Do the same again with the weights 3,
 * 4, 5, 6, 7, 8, 9, 10. A remainder from 0 to 9 is the check digit. If the
 * remainder is 10 again, the check digit is 0.
 *
 * History:
 *
 * - 2026-11-08, 1.14.0 (#173): Check only the length of 10-digit numbers.
 * - 2026-11-08, 1.14.0 (#172): Accept 9-digit numbers whatever their first
 *   digit.
 * - 2020-12-31, 0.2.4 (7415200): Added.
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -/');

  if (err !== null) {
    return [value, err];
  }
  if (value.startsWith('BG')) {
    return [value.slice(2), null];
  }
  return [value, err];
}

function checkLegal(value: string): boolean {
  const [front, check] = strings.splitAt(value, -1);

  let sum = weightedSum(front, {
    modulus: 11,
    weights: [1, 2, 3, 4, 5, 6, 7, 8],
  });

  if (sum === 10) {
    sum = weightedSum(front, {
      modulus: 11,
      weights: [3, 4, 5, 6, 7, 8, 9, 10],
    });
  }

  return String(sum % 10) === check;
}

const impl: Validator = {
  name: 'Bulgarian VAT Number',
  localName: 'Идентификационен номер по ДДС',
  abbreviation: 'ДДС номер',
  examples: ['175074752', '1234567890'],
  formats: ['nnnnnnnnn', 'nnnnnnnnnn'],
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
    if (value.length !== 9 && value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length === 9 && !checkLegal(value)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: value.length === 10,
      isCompany: value.length === 9,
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
