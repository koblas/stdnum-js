/**
 * ИНН (Идентификационный номер налогоплательщика, Russian tax identifier). (aka INN)
 *
 * The Identifikatzionny nomer nalogoplatel'shchika is a Russian tax
 * identification number. It has 10 digits for companies and 12 digits for
 * persons.
 *
 * Check digit:
 *
 * A number of 10 digits has one check digit, the last digit. Multiply the
 * first 9 digits, in order, by the weights 2, 4, 10, 3, 5, 9, 4, 6 and 8. Add
 * the results. Divide the sum by 11 and take the remainder. A remainder from 0
 * to 9 is the check digit. A remainder of 10 gives the check digit 0.
 *
 * A number of 12 digits has two check digits, the 11th and the 12th digit.
 * Both are worked out like the one above, with other weights. For the 11th
 * digit, multiply the first 10 digits by the weights 7, 2, 4, 10, 3, 5, 9, 4,
 * 6 and 8. For the 12th digit, multiply the first 11 digits, so the 11th digit
 * is included, by the weights 3, 7, 2, 4, 10, 3, 5, 9, 4, 6 and 8. Each time,
 * add the results, divide the sum by 11 and take the remainder. A remainder of
 * 10 gives 0.
 *
 * History:
 *
 * - 2020-08-27, 0.0.2 or earlier (670d625): Added.
 *
 * More information:
 *    https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/RussianFederation-TIN.pdf
 *
 * INN == VAT PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Russian Tax Identifier',
  localName: 'Идентификационный номер налогоплательщика',
  abbreviation: 'ИНН',
  examples: ['123456789047', '1234567894'],
  formats: ['nnnnnnnnnnnn', 'nnnnnnnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value.toLocaleUpperCase();
  },

  format(input: string): string {
    const [value] = clean(input);

    return value;
  },

  /**
   * Check if the number is a valid INN number.
   * This checks the length, formatting and other contraints. It does not check
   * for control letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 10 && value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    let digit: string;
    const [front, check] = strings.splitAt(
      value,
      value.length === 10 ? -1 : -2,
    );

    if (value.length === 10) {
      digit = String(
        weightedSum(front, {
          weights: [2, 4, 10, 3, 5, 9, 4, 6, 8],
          modulus: 11,
        }) % 10,
      );
    } else {
      const d1 = String(
        weightedSum(front, {
          weights: [7, 2, 4, 10, 3, 5, 9, 4, 6, 8],
          modulus: 11,
        }) % 10,
      );
      const d2 = String(
        weightedSum(front + d1, {
          weights: [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8],
          modulus: 11,
        }) % 10,
      );

      digit = `${d1}${d2}`;
    }

    if (digit !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: value.length === 12,
      isCompany: value.length === 10,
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
