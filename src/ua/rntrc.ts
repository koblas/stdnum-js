/**
 * РНОКПП, RNTRC (Individual taxpayer registration number in Ukraine).
 *
 * The РНОКПП (Реєстраційний номер облікової картки платника податків,
 * registration number of the taxpayer's registration card) is a unique
 * identification number given to individuals in Ukraine. The number has 10
 * digits, and the last is a check digit.
 *
 * Check digit:
 *
 * The check digit is the last of the 10 digits. Multiply the first 9 digits,
 * from left to right, by these weights:
 *
 *   -1, 5, 7, 9, 4, 6, 10, 5, 7
 *
 * The first weight is negative, so the first digit is subtracted. Add the
 * results. When the sum is below 0, add 11 until it is 0 or more. Divide the
 * sum by 11 and take the remainder. A remainder from 0 to 9 is the check digit.
 * A remainder of 10 gives the check digit 0.
 *
 * History:
 *
 * - 2021-03-31, 0.3.0 (d7c3dda): Added.
 *
 * More information:
 *    https://uk.wikipedia.org/wiki/РНОКПП
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: "Ukrainian Registration Number of the Taxpayer's Registration Card",
  localName: 'Реєстраційний номер облікової картки платника податків',
  abbreviation: 'РНОКПП',
  examples: ['1759013776'],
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

    const [front, check] = strings.splitAt(value, -1);

    const sum = weightedSum(front, {
      weights: [-1, 5, 7, 9, 4, 6, 10, 5, 7],
      modulus: 11,
    });

    if (String(sum % 10) !== check) {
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
