/**
 * Fødselsnummer (Norwegian birth number, the national identity number).
 *
 * The Fødselsnummer has eleven digits. They are the person's date of birth, a
 * serial number and two check digits. People who live in Norway for a short
 * time can get a D-number instead, which has 4 added to the first digit.
 *
 * From 1 January 2032, new numbers follow wider rules, because the old ones
 * leave too few numbers for each date of birth. The first check digit can then
 * have up to four values, and the serial number no longer shows the century of
 * birth. Nobody's number changes, and the new numbers can also go to people
 * born before 2032. This validator uses the wider rules from that date on, by
 * the clock of the computer it runs on.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - The wider rules are used from 2032 on.
 *
 * Check digit:
 *
 * The 10th and 11th digits are the check digits.
 *
 * For the 10th digit, multiply the first 9 digits by the weights 3, 7, 6, 1,
 * 8, 9, 4, 5, 2 and add the results. Divide the sum by 11 and take the
 * remainder. Subtract the remainder from 11. The result is the check digit.
 * When the remainder is 0, the check digit is 0. From 2032 on, the digit can
 * also be 1, 2 or 3 higher than this result. When that gives 11 or more,
 * subtract 11.
 *
 * For the 11th digit, multiply the first 10 digits by the weights 5, 4, 3, 2,
 * 7, 6, 5, 4, 3, 2 and add the results. The 10th digit, the first check digit,
 * is one of them. Then go on as for the 10th digit: divide the sum by 11, take
 * the remainder and subtract it from 11. When the remainder is 0, the check
 * digit is 0.
 *
 * A result of 10 is not a single digit, so it can't be used.
 *
 * History:
 *
 * - 2026-12-31 (#409): Accept the new numbers from 2032 on.
 * - 2023-09-06, 1.10.1 (731e9b1): Correct how the century of birth is read from
 *   the individual number.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2023-08-25, 1.9.16 (36f5c7e): Accept numbers whose check digits are 0.
 * - 2021-03-29, 0.3.0 (b815ac0): Added.
 *
 * Source:
 *   https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/ (rules from 2032)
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

// 1 January 2032 in Norway, when the first numbers with the wider rules are
// given out
const WIDER_RULES_START = Date.parse('2032-01-01T00:00:00+01:00');

function checkBirthdate(value: string, widerRules: boolean) {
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

  // The serial number of a new number says nothing about the century
  if (widerRules) {
    return [1900, 2000].some(century =>
      isValidDate(String(century + yy), String(mm), String(dd), true),
    );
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

    const widerRules = Date.now() >= WIDER_RULES_START;

    if (!checkBirthdate(value, widerRules)) {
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

    // 0 under the old rules, and 0 to 3 under the wider ones
    const remainder1 = (sum1 + parseInt(check1, 10)) % 11;

    if (
      remainder1 > (widerRules ? 3 : 0) ||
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
