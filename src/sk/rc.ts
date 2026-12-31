/**
 * RČ (Rodné číslo, the Slovak birth number).
 *
 * The number identifies a person. Most people in Slovakia have no tax number,
 * because the tax office only gives one to those who must register, such as
 * people who run a business. The birth number is then used in place of a tax
 * number.
 *
 * The number has 9 or 10 digits, often written with a slash after the sixth.
 * People born before 1954 have 9 digits, and people born later have 10. The
 * first 6 digits are the birth date: year, month and day. For women, 50 is added
 * to the month, so it is 51 to 62.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - A month with 20 or 70 added is rejected. Only Czechia uses those.
 *  - A number with 10 digits must always divide by 11, with no exception.
 *
 * Check digit:
 *
 * A number of 9 digits has no check digit. In a number of 10 digits, the last
 * digit is the check digit.
 *
 * Read the first 9 digits as one number. Divide it by 11 and take the
 * remainder. When the remainder is less than 10, it is the check digit. The
 * whole number then divides by 11. When the remainder is 10, no check digit
 * fits, and the number is never valid.
 *
 * History:
 *
 * - 2026-12-31 (#401): Reject months and check digits that only Czechia uses.
 * - 2021-07-15, 1.2.1 or earlier (f62c3f9): Added.
 *
 * Source
 *   https://static.slov-lex.sk/static/SK/ZZ/1995/301/20240715.html (Act 301/1995, sections 2 and 10)
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/slovak-republic-tin.pdf
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { Validator, ValidateReturn } from '../types';
import * as rc from '../cz/rc';

const impl: Validator = {
  ...rc,
  name: 'Slovak Birth Number',
  localName: 'Rodné číslo',
  abbreviation: 'RC',

  validate(input: string): ValidateReturn {
    const result = rc.validate(input);

    if (!result.isValid) {
      return result;
    }

    const value = result.compact;
    const month = parseInt(value.slice(2, 4), 10) % 50;

    // Unlike the Czech number, only 50 can be added to the month
    if (month > 12) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    // The Czech exception for a remainder of 10 is not in the Slovak law
    if (value.length === 10 && parseInt(value, 10) % 11 !== 0) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return result;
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
