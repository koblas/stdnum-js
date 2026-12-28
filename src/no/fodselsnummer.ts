/**
 * Fødselsnummer (Norwegian birth number, the national identity number).
 *
 * The Fødselsnummer has eleven digits. They are the person's date of birth, a
 * serial number and two check digits.
 *
 * Check digit:
 *
 * The 10th and 11th digits are the check digits.
 *
 * For the 10th digit, multiply the first 9 digits by the weights 3, 7, 6, 1,
 * 8, 9, 4, 5, 2 and add the results. Divide the sum by 11 and take the
 * remainder. Subtract the remainder from 11. The result is the check digit.
 * When the remainder is 0, the check digit is 0.
 *
 * For the 11th digit, multiply the first 10 digits by the weights 5, 4, 3, 2,
 * 7, 6, 5, 4, 3, 2 and add the results. The 10th digit, the first check digit,
 * is one of them. Then go on as for the 10th digit: divide the sum by 11, take
 * the remainder and subtract it from 11. When the remainder is 0, the check
 * digit is 0.
 *
 * When a remainder is 1, the result is 10, which is not a single digit. Such
 * a number is never valid.
 *
 * Source:
 *   https://no.wikipedia.org/wiki/F%C3%B8dselsnummer
 *   https://en.wikipedia.org/wiki/National_identification_number#Norway
 *
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -:');
}

function checkBirthdate(value: string) {
  // eslint-disable-next-line prefer-const
  let [dd, mm, yy, rest] = strings
    .splitAt(value, 2, 4, 6, 9)
    .map(v => parseInt(v, 10));

  // Correct the birth day for D-numbers. These have a modified first digit.
  // https://no.wikipedia.org/wiki/F%C3%B8dselsnummer#D-nummer
  if (dd > 40) {
    dd -= 40;
  }
  // Correct the birth month for H-numbers. These have a modified third digit.
  // https://no.wikipedia.org/wiki/F%C3%B8dselsnummer#H-nummer
  if (mm > 40) {
    mm -= 40;
  }
  if (rest < 500) {
    yy += 1900;
  } else if (rest < 750 && yy > 54) {
    yy += 1800;
  } else if (rest < 1000 && yy < 40) {
    yy += 2000;
  } else if (rest >= 900 && rest < 1000 && yy >= 40) {
    yy += 1900;
  } else {
    return false;
  }

  return isValidDate(String(yy), String(mm), String(dd), true);
}

const impl: Validator = {
  name: 'Norwegian National Identity Number',
  localName: 'Fødselsnummer',
  examples: ['15108695088'],
  formats: ['nnnnnn nnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 6).join(' ');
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
    if (!checkBirthdate(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front1, check1] = strings.splitAt(value, 9, 10);
    const [front2, check2] = strings.splitAt(value, 10);

    const sum1 = weightedSum(front1, {
      weights: [3, 7, 6, 1, 8, 9, 4, 5, 2],
      modulus: 11,
    });
    const sum2 = weightedSum(front2, {
      weights: [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
      modulus: 11,
    });

    if (
      String((11 - sum1) % 11) !== check1 ||
      String((11 - sum2) % 11) !== check2
    ) {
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
