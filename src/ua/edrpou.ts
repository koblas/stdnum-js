/**
 * ЄДРПОУ, EDRPOU (Identifier for enterprises and organizations in Ukraine).
 *
 * The ЄДРПОУ (Єдиного державного реєстру підприємств та організацій України,
 * Unified State Register of Enterprises and Organizations of Ukraine) is a
 * unique identification number of a legal entity in Ukraine. The number has 8
 * digits, and the last is a check digit.
 *
 * Check digit:
 *
 * The last digit is the check digit. The weights depend on the first digit of
 * the number. When the first digit is 3, 4 or 5, the weights are 7, 1, 2, 3,
 * 4, 5 and 6. For any other first digit, the weights are 1, 2, 3, 4, 5, 6 and
 * 7.
 *
 * Multiply the first 7 digits, in order, by the weights. Add the results.
 * Divide the sum by 11 and take the remainder. A remainder from 0 to 9 is the
 * check digit.
 *
 * A remainder of 10 needs a second pass. Add 2 to each weight, which gives 9,
 * 3, 4, 5, 6, 7 and 8, or 3, 4, 5, 6, 7, 8 and 9. Multiply the same 7 digits
 * by these weights. Add the results, divide the sum by 11 and take the
 * remainder. A remainder from 0 to 9 is the check digit. When the remainder is
 * 10 again, the check digit is 0.
 *
 * History:
 *
 * - 2021-03-31, 0.3.0 (d7c3dda): Added.
 *
 * Source:
 *   https://uk.wikipedia.org/wiki/Код_ЄДРПОУ
 *   https://1cinfo.com.ua/Articles/Proverka_koda_po_EDRPOU.aspx
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Ukrainian Unified State Register of Enterprises and Organizations',
  localName: 'Єдиного державного реєстру підприємств та організацій України',
  abbreviation: 'ЄДРПОУ',
  examples: ['32855961'],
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

    const [front, check] = strings.splitAt(value, -1);

    const weights = '345'.includes(front[0])
      ? [7, 1, 2, 3, 4, 5, 6]
      : [1, 2, 3, 4, 5, 6, 7];

    let sum = weightedSum(front, {
      weights,
      modulus: 11,
    });

    if (sum === 10) {
      sum = weightedSum(front, {
        weights: weights.map(v => v + 2),
        modulus: 11,
      });
    }
    if (String(sum % 10) !== check) {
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
