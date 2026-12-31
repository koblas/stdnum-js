/**
 * Registrikood (Estonian organization registration code).
 *
 * Every organization gets a unique tax identification code from the commercial
 * register, the state register or the non-profit associations and foundations
 * register. The code has 8 digits.
 *
 * Commercial company numbers start with a 1, schools and government numbers
 * with a 7, non-profit organizations with an 8 and foundations with a 9. The
 * number uses the same check digit algorithm as the Isikukood, although this is
 * not documented.
 *
 * Check digit:
 *
 * The check digit is the last of the 8 digits. Multiply the first 7 digits,
 * from left to right, by the weights 1, 2, 3, 4, 5, 6 and 7. Add the results.
 * Divide the sum by 11 and take the remainder. A remainder from 0 to 9 is the
 * check digit.
 *
 * When the remainder is 10, calculate again with the weights 3, 4, 5, 6, 7, 8
 * and 9. A remainder from 0 to 9 is then the check digit. When the remainder is
 * 10 again, the check digit is 0.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the English name from "Estonian Organisation
 *   Registration Code" to "Estonian Organization Registration Code".
 * - 2021-01-03, 0.2.6 (b679350): Added.
 *
 * Source
 *  https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Estonia-TIN.pdf
 *   https://ariregister.rik.ee/
 *   https://mtr.mkm.ee/
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { ikCheck } from './ik';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/');
}

const impl: Validator = {
  name: 'Estonian Organization Registration Code',
  localName: 'Registrikood',
  examples: ['12345678'],
  formats: ['nnnnnnnn'],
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
    if (value.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!['1', '7', '8', '9'].includes(value[0])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!ikCheck(value)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: true,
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
