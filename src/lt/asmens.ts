/**
 * Asmens kodas (Lithuanian, personal numbers).
 *
 * The Asmens kodas has 11 digits. The first digit gives the gender and birth
 * century. The second through seventh digits give the birth date. A
 * three-digit serial and a check digit follow.
 *
 * Birth dates in the future are rejected; python-stdnum only checks that the
 * date exists. See https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * The last digit, the 11th, is the check digit. It is checked the same way as
 * ee/ik.
 *
 * Multiply the first 10 digits by the weights 1, 2, 3, 4, 5, 6, 7, 8, 9, 1 and
 * add the results. Divide the sum by 11 and take the remainder. When the
 * remainder is less than 10, it is the check digit.
 *
 * When the remainder is 10, do the sum again with the weights 3, 4, 5, 6, 7,
 * 8, 9, 1, 2, 3. Divide the new sum by 11 and take the remainder. When this
 * remainder is less than 10, it is the check digit. When it is 10 again, the
 * check digit is 0.
 *
 * History:
 *
 * - 2021-03-24, 0.2.14 (8cac9a8): Added.
 *
 * Source:
 *   https://lt.wikipedia.org/wiki/Asmens_kodas
 *   https://en.wikipedia.org/wiki/National_identification_number#Lithuania
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { ikCheck, ikCheckDate } from '../ee/ik';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/');
}

const impl: Validator = {
  name: 'Lithuanian Personal Code',
  localName: 'Asmens Kodas',
  examples: ['33309240064'],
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

    if (value[0] !== '9' && !ikCheckDate(value)) {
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
