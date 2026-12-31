/**
 * RČ (Rodné číslo, the Czech birth number).
 *
 * The birth number (RČ, Rodné číslo) is the Czech national identifier. The
 * number has 9 or 10 digits. Numbers given out after January 1st 1954 should
 * have 10 digits. The number includes the person's birth date and gender.
 *
 * For women, 50 is added to the month. When the numbers for a day run out, 20
 * more is added to the month in a number with 10 digits. So the month is 1 to
 * 12, 21 to 32, 51 to 62 or 71 to 82.
 *
 * The Slovak number (sk/rc) looks the same, but its rules are stricter.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - When the first 9 digits mod 11 give 10, the check digit 0 is accepted
 *    only for birth years before 1985, when FSÚ regulation Vk. 2898/1985
 *    ended that exception. python-stdnum accepts it for any year.
 *  - Birth dates in the future are rejected.
 *  - Months outside the four ranges above are rejected.
 *
 * Check digit:
 *
 * A number with 9 digits has no check digit. In a number with 10 digits, the
 * check digit is the last digit. Read the first 9 digits as one number. Divide
 * it by 11 and take the remainder. A remainder from 0 to 9 is the check digit.
 *
 * A remainder of 10 depends on the birth year. The first 2 digits are the last
 * 2 digits of the year. In a number with 10 digits, the values 54 to 99 mean
 * 1954 to 1999, and 00 to 53 mean 2000 to 2053. For a birth year before 1985, a
 * remainder of 10 gives the check digit 0. For 1985 or later, a number with a
 * remainder of 10 is never valid.
 *
 * History:
 *
 * - 2026-12-31 (#407): Reject impossible months.
 * - 2026-11-10, 1.16.0 (#242): Accept 9-digit numbers from 1880.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2021-01-01, 0.2.5 (2ac8ec6): Added.
 *
 * Source
 *   https://dastacr.cz/dasta/hypertext/DSBET.htm (quotes Act 133/2000)
 *   https://www.domzo13.cz/sw/evok/help/born_numbers.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' /');
}

const impl: Validator = {
  name: 'Czech Birth Number',
  localName: 'Rodné číslo',
  abbreviation: 'RČ',
  examples: ['7103192745', '991231123'],
  formats: ['nnnnnn/nnnn', 'nnnnnn/nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 6).join('/');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 10 && value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [yy, mm, dd] = strings.splitAt(value, 2, 4, 6);
    // 50 is added to the month for women. In 10 digit numbers, 20 more is added
    // when the numbers for a day run out
    let mon = parseInt(mm, 10);
    if (mon > 50) {
      mon -= 50;
    }
    if (mon > 20 && value.length === 10) {
      mon -= 20;
    }
    let year = parseInt(yy, 10) + 1900;
    if (value.length === 9) {
      if (year >= 1980) {
        year -= 100;
      }
      if (year > 1953) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else if (year < 1954) {
      year += 100;
    }
    if (!isValidDate(String(year), String(mon), dd, true)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // 9 digit numbers were used until 1954
    // only 10 digit numbers have check digits
    if (value.length === 10) {
      const [front, check] = strings.splitAt(value, -1);

      const sum = (parseInt(front, 10) % 11) % (year < 1985 ? 10 : 11);

      if (String(sum) !== check) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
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
