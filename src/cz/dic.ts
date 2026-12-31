/**
 * DIČ (Daňové identifikační číslo, Czech VAT number).
 *
 * The number has 8, 9 or 10 digits and includes a check digit. It identifies
 * taxpayers for VAT (DPH in Czech). The number can refer to:
 *
 * - legal entities (8 digit numbers)
 * - individuals with a RČ (the 9 or 10 digit Czech birth number)
 * - individuals without a RČ (9 digit numbers that begin with a 6)
 *
 * Legal entities without a business number also get a number that begins
 * with a 6.
 *
 * Check digit:
 *
 * The length and the first digit decide how the number is checked.
 *
 * With 8 digits, the last one is the check digit. Multiply the first 7 digits by
 * 8, 7, 6, 5, 4, 3 and 2, and add the results. Divide the sum by 11 and take the
 * remainder. A remainder of 0 gives the check digit 1, a remainder of 1 gives 0,
 * and a remainder of 10 gives 1. For any other remainder, the check digit is 11
 * minus the remainder.
 *
 * With 9 digits that begin with a 6, the last one is the check digit. Leave out
 * the 6. Multiply the next 7 digits by 8, 7, 6, 5, 4, 3 and 2, and add the
 * results. Divide the sum by 11 and take the remainder. A remainder of 0 gives
 * the check digit 8, and a remainder of 1 gives 9. For any other remainder, the
 * check digit is the remainder minus 2.
 *
 * Any other number is a birth number. It is checked the same way as cz/rc: one
 * with 10 digits has a check digit, and one with 9 digits has none.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-12-31 (#365): Use made-up numbers in examples and tests.
 * - 2026-11-08, 1.14.0 (#169): Correct special 9-digit DIC check to match
 *   python-stdnum (fixes #164).
 * - 2021-01-01, 0.2.5 (2ac8ec6): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/czechia-tin.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { pymod } from '../util/pymod';
import { Validator, ValidateReturn } from '../types';
import { validate as rcValidate } from './rc';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -');
  if (err !== null) {
    return [value, err];
  }
  if (value.startsWith('CZ')) {
    return [value.slice(2), null];
  }

  return [value, null];
}

function checkLegal(value: string): boolean {
  const [front, check] = strings.splitAt(value, -1);

  const sum = weightedSum(front, {
    modulus: 11,
    weights: [8, 7, 6, 5, 4, 3, 2, 1],
  });

  const v = (11 - sum) % 11;

  return (v === 0 ? '1' : String(v % 10)) === check;
}

function checkSpecial(value: string): boolean {
  // Reference: python-stdnum cz/dic.py::calc_check_digit_special
  //   check = sum((8 - i) * int(n) for i, n in enumerate(number[1:8])) % 11
  //   return str((8 - (10 - check) % 11) % 10)
  //
  // The weighted sum runs over digits 2..8 only: the leading 6 and the check
  // digit are excluded (weights [8, 7, 6, 5, 4, 3, 2]). The final reduction
  // relies on Python's always-non-negative modulo, so pymod is used to match
  // it -- JS '%' keeps the dividend's sign and would yield a negative digit.
  const [, front, check] = strings.splitAt(value, 1, -1);

  const sum = weightedSum(front, {
    modulus: 11,
    weights: [8, 7, 6, 5, 4, 3, 2],
  });
  const digit = String(pymod(8 - ((10 - sum) % 11), 10));

  return digit === check;
}

const impl: Validator = {
  name: 'Czech VAT Number',
  localName: 'Daňové identifikační číslo',
  abbreviation: 'DIČ',
  examples: ['12345679', '612345670'],
  formats: ['nnnnnnnn', 'nnnnnnnnn', 'nnnnnnnnnn'],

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
    if (![8, 9, 10].includes(value.length)) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length === 8) {
      if (value.startsWith('9')) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }

      if (!checkLegal(value)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }

      return {
        isValid: true,
        compact: value,
        isIndividual: false,
        isCompany: true,
      };
    }
    if (value.length === 9 && value.startsWith('6')) {
      if (!checkSpecial(value)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }

      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: true,
      };
    }

    return rcValidate(value);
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
