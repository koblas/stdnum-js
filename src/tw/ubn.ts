/**
 * UBN (Unified Business Number, 統一編號, Taiwanese tax number).
 *
 * The Unified Business Number (UBN, 統一編號) is assigned to businesses in Taiwan
 * for tax (VAT) purposes. The number has 8 digits, and the last is a check
 * digit.
 *
 * Check digit:
 *
 * The last digit, the 8th, is the check digit. All 8 digits take part in the
 * check. Multiply them, from left to right, by these weights:
 *
 *   1, 2, 1, 2, 1, 2, 4, 1
 *
 * Do not add the results themselves. Add the digits of each result. A result
 * of 12, for example, adds 1 and 2. The number passes when the sum divides by
 * 5 with no remainder.
 *
 * There is one special case. When the 7th digit is 7, the number also passes
 * when the sum plus 1 divides by 5 with no remainder. The 7th digit times 4 is
 * then 28, and its digits add up to 10. The 10 may count as 1 and 0, which
 * adds 1 to the sum, or as 0 alone.
 *
 * Since 2023-04-01 the Ministry of Finance uses a looser check digit rule: the
 * weighted digit sum must be "divisible by 5", where before it had to be
 * "divisible by 10". This makes room for more numbers and keeps existing
 * numbers valid, because every old, divisible-by-10 number is also divisible by
 * 5.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the English name from "Taiwanese Business
 *   Administration Number" to "Taiwanese Unified Business Number". Set the
 *   local name to "統一編號".
 * - 2026-07-08, 1.12.2 (#159): Accept 2023 relaxed check-digit rule (divisible
 *   by 5).
 * - 2023-06-30, 1.6.4 (84e2279): Change the English name from "Taiwanese
 *   Unified Business Number" to "Taiwanese Business Administration Number".
 *   Remove the local name "統一編號".
 * - 2020-12-29, 0.2.0 (b16f22d): Added.
 *
 * Source
 *    https://zh.wikipedia.org/wiki/統一編號
 *    https://findbiz.nat.gov.tw/fts/query/QueryBar/queryInit.do?request_locale=en
 *    https://www.fia.gov.tw/singlehtml/3?cntId=c4d9cff38c8642ef8872774ee9987283
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Taiwanese Unified Business Number',
  localName: '統一編號',
  abbreviation: 'UBN',
  examples: ['00501503'],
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

    const weights = [1, 2, 1, 2, 1, 2, 4, 1];

    const digits = weights
      .map((w, idx) => String(parseInt(value[idx], 10) * w))
      .join('');
    const sum = digits
      .split('')
      .reduce((acc, d) => (acc + parseInt(d, 10)) % 10, 0);

    // The weighted digit sum must be divisible by 5 (was 10 before 2023-04-01).
    // Special case: when the 7th digit is 7 its product 7*4=28 sums to 10, which
    // may be counted as either 1 or 0, so a remainder of 4 is also accepted.
    if (!(sum % 5 === 0 || (value[6] === '7' && (sum + 1) % 5 === 0))) {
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
