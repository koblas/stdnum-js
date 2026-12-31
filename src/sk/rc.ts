/**
 * RČ (Rodné číslo, the Slovak birth number).
 *
 * The number identifies a person. Most people in Slovakia have no tax number,
 * because the tax office only gives one to those who must register, such as
 * people who run a business. The birth number is then used in place of a tax
 * number.
 *
 * The number has 9 or 10 digits, often written with a slash after the sixth.
 * The first 6 digits are the birth date: year, month and day. A month from 51
 * to 62 is also possible: it is the month plus 50. It is checked the same way
 * as cz/rc.
 *
 * Check digit:
 *
 * A number of 9 digits has no check digit. In a number of 10 digits, the last
 * digit is the check digit.
 *
 * Read the first 9 digits as one number. Divide it by 11 and take the
 * remainder. When the remainder is less than 10, it is the check digit.
 *
 * When the remainder is 10, the result depends on the birth year. For a birth
 * year before 1985, the check digit is 0. For a birth year from 1985 on, no
 * check digit fits, and the number is never valid.
 *
 * In a number of 10 digits, the first 2 digits give the birth year. The digits
 * 54 to 99 mean 1954 to 1999. The digits 00 to 53 mean 2000 to 2053. So the
 * years before 1985 are the ones with the digits 54 to 84.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/slovak-republic-tin.pdf
 *
 * PERSON
 */

import { Validator } from '../types';
import * as rc from '../cz/rc';

const impl: Validator = {
  ...rc,
  name: 'Slovak Birth Number',
  localName: 'Rodné číslo',
  abbreviation: 'RC',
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
