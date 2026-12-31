/**
 * SSN (U.S. Social Security Number).
 *
 * The Social Security Number is used to identify individuals for taxation
 * purposes. It is a 9-digit number that has a 3-digit area number, a 2-digit
 * group number and a 4-digit serial number. The number does not use a check
 * digit. Area 000, 666 and 900-999, group 00 and serial 0000 are never
 * assigned.
 *
 * Placeholders such as 111-11-1111 and numbers from sample cards and
 * advertising are rejected too. python-stdnum accepts most of these, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#319): Correct the list of known sample numbers.
 * - 2026-12-27, 1.18.0 (#318): Reject serial number 0000.
 * - 2020-11-28, 0.0.9 (ec19033): Added.
 *
 * Sources:
 *    https://en.wikipedia.org/wiki/Social_Security_number
 *    https://www.ssa.gov/employer/verifySSN.htm
 *    https://secure.ssa.gov/poms.nsf/lnx/0110201035 (never assigned)
 *    https://www.hud.gov/sites/documents/43301x62hsgh.pdf (sample cards)
 *    https://www.hud.gov/sites/dfiles/PIH/documents/50058errorcodes.pdf
 *      (placeholders)
 *
 * INDIVIDUAL
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

const invalidSSN = [
  // Placeholders
  '111111111',
  '222222222',
  '333333333',
  '444444444',
  '555555555',
  '777777777',
  '888888888',
  // Printed on sample cards or used in advertising
  '022281852',
  '042103580',
  '062360794',
  '078051120',
  '095073645',
  '128036045',
  '135016629',
  '141186941',
  '165167999',
  '165187999',
  '165207999',
  '165227999',
  '165247999',
  '189092294',
  '212097694',
  '219099999',
  '306302348',
  '308125070',
  '457555462',
  '468288779',
  '549241889',
];

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, '- ');
}

const impl: Validator = {
  name: 'U.S. Social Security Number',
  localName: 'Social Security Number',
  abbreviation: 'SSN',
  examples: ['536904399'],
  formats: ['nnn-nn-nnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 5).join('-');
  },

  /**
   * Check if the number is a valid SSN number.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (invalidSSN.includes(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (/^(000|666|9)\d+/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (/^\d{3}00\d{4}/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (value.endsWith('0000')) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
