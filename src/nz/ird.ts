/**
 * IRD number (New Zealand Inland Revenue Department (Te Tari Taake) number).
 *
 * The New Zealand Inland Revenue Department (Te Tari Taake) uses the IRD number
 * to identify businesses and individuals for tax purposes. The number has 8 or
 * 9 digits, and the last digit is a check digit. Valid numbers lie between
 * 10-000-000 and 200-000-000.
 *
 * In February 2026 Inland Revenue raised the maximum valid IRD number from
 * 150,000,000 to 200,000,000. python-stdnum still uses 150,000,000 as the upper
 * limit, so this module deliberately differs from it there.
 *
 * Check digit:
 *
 * The last digit is the check digit. Take the digits before it. A number of 8
 * digits has 7 of them, so write a 0 in front to get 8 digits. Multiply the 8
 * digits, in order, by the weights 3, 2, 7, 6, 5, 4, 3 and 2. Add the results.
 * Divide the sum by 11 and take the remainder. A remainder of 0 gives the
 * check digit 0. For a remainder from 2 to 10, the check digit is 11 minus the
 * remainder.
 *
 * A remainder of 1 would give 10, so it needs a second pass. Multiply the same
 * 8 digits by the weights 7, 4, 3, 2, 5, 2, 7 and 6. Add the results, divide
 * the sum by 11 and take the remainder. Again, a remainder of 0 gives 0, and a
 * remainder from 2 to 10 gives 11 minus the remainder. When the remainder is 1
 * again, no check digit fits and the number is not valid.
 *
 * History:
 *
 * - 2026-11-20, 1.17.4 (#271): Format 9-digit numbers as nnn-nnn-nnn.
 * - 2026-11-16, 1.17.2 (#266): Raise the upper limit to 200,000,000.
 * - 2026-11-10, 1.16.0 (#254): Reject numbers outside the issued range.
 * - 2020-12-29, 0.1.7 (c1777c6): Added.
 *
 * Source
 *   https://www.ird.govt.nz/updates/news-folder/2026/increase-to-ird-number-validation-upper-limit
 *   https://www.ird.govt.nz/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/nz/ird.py
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/New%20Zealand-TIN.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -');

  if (err !== null) {
    return [value, err];
  }

  if (value.startsWith('NZ')) {
    return [value.slice(2), null];
  }

  return [value, null];
}

const impl: Validator = {
  name: 'Inland Revenue Department Number',
  localName: 'Te Tari Taake',
  abbreviation: 'IRD',
  examples: ['49091850'],
  formats: ['nn-nnn-nnn', 'nnn-nnn-nnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);
    const front = value.length === 9 ? 3 : 2;

    return strings.splitAt(value, front, front + 3).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 8 && value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    // Numbers outside this range are not valid IRD numbers (upper limit raised
    // from 150,000,000 to 200,000,000 by Inland Revenue in February 2026)
    const num = parseInt(value, 10);
    if (num <= 10000000 || num >= 200000000) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [frontV, check] = strings.splitAt(value, -1);
    const front = frontV.padStart(8, '0');

    let sum =
      (11 -
        weightedSum(front, {
          weights: [3, 2, 7, 6, 5, 4, 3, 2],
          modulus: 11,
        })) %
      11;
    if (sum === 10) {
      sum =
        (11 -
          weightedSum(front, {
            weights: [7, 4, 3, 2, 5, 2, 7, 6],
            modulus: 11,
          })) %
        11;
    }

    if (String(sum) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true, // cannot determine based on ird
      isCompany: true, // cannot determine based on ird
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
