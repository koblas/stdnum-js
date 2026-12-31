/**
 * Isikukood (Estonian Personal ID number).
 *
 * The number has 11 digits. The first digit gives the gender and the century
 * the person was born in. The next 6 digits are the birth date. Then come a 3
 * digit serial and a check digit.
 *
 * Birth dates in the future are rejected; python-stdnum only checks that the
 * date exists. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The last digit is the check digit. Multiply the first 10 digits, in order,
 * by the weights 1, 2, 3, 4, 5, 6, 7, 8, 9 and 1. Add the results. Divide the
 * sum by 11 and take the remainder. A remainder from 0 to 9 is the check
 * digit.
 *
 * A remainder of 10 needs a second pass. Multiply the same 10 digits by the
 * weights 3, 4, 5, 6, 7, 8, 9, 1, 2 and 3. Add the results, divide the sum by
 * 11 and take the remainder. A remainder from 0 to 9 is the check digit. When
 * the remainder is 10 again, the check digit is 0.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#230): Check the birth date.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2021-01-03, 0.2.6 (b679350): Added.
 *
 * Source
 *    https://www.riigiteataja.ee/akt/106032012004
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDateCompactYYYYMMDD, strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

export function ikCheck(value: string): boolean {
  const [front, check] = strings.splitAt(value, -1);

  let sum = weightedSum(front, {
    modulus: 11,
    weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6],
  });
  if (sum === 10) {
    sum = weightedSum(front, {
      modulus: 11,
      weights: [3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    });
  }

  return String(sum % 10) === check;
}

export function ikCheckDate(value: string): boolean {
  let century;

  switch (value[0]) {
    case '1':
    case '2':
      century = '18';
      break;
    case '3':
    case '4':
      century = '19';
      break;
    case '5':
    case '6':
      century = '20';
      break;
    case '7':
    case '8':
      century = '21';
      break;
    default:
      return false;
  }

  return isValidDateCompactYYYYMMDD(`${century}${value.slice(1, 7)}`, true);
}

const impl: Validator = {
  name: 'Estonian Personal ID Number',
  localName: 'Isikukood',
  abbreviation: 'IK',
  examples: ['36805280109'],
  formats: ['nnnnnnnnnnn'],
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
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!ikCheckDate(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!ikCheck(value)) {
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
