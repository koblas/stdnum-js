/**
 * PPS No (Personal Public Service Number, Irish personal number).
 *
 * The Personal Public Service number has 7 digits and one or two letters. The
 * first letter is a check character. A second letter should be present on new
 * numbers as of 2013. It can be 'A' (for individuals) or 'H' (for
 * non-individuals, such as limited companies, trusts, partnerships and
 * unincorporated bodies). Some people also got a number with 'H', for a tax on
 * their home. So 'H' doesn't show who the holder is. As of 2024, 'B' was
 * accepted as a second letter on all new PPS numbers. Older values may have
 * 'W', 'T', 'X' or 'Z' as the second letter; the check ignores it. 'T', 'X'
 * and 'Z' were used until the end of 2018.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - 'Z' is accepted as the second letter.
 *
 * Check digit:
 *
 * The check character is the 8th character, the first letter. Each letter has
 * a value: W is 0, A is 1, B is 2 and so on up to V, which is 22. Multiply the
 * 7 digits, from left to right, by the weights 8, 7, 6, 5, 4, 3, 2. Add the
 * products. When the number has a second letter and it is A, B or H, add 9
 * times the value of that letter. Divide the sum by 23 and take the remainder.
 * The check character is the letter with that value.
 *
 * The check letter is calculated the same way as in ie/vat.
 *
 * History:
 *
 * - 2026-12-31 (#405): Accept the old Z suffix.
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-07-08, 1.12.3 (#160): Accept 'B' as second letter (2024 rule).
 * - 2021-03-19, 0.2.14 (72e4eae): Added.
 *
 * Source
 *   https://www.revenue.ie/en/tax-professionals/tdm/stamp-duty/file-and-pay/chapter-03-tax-reference-numbers/tax-reference-numbers.pdf (the letter H)
 *   https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-42/42-04-35a.pdf (the letters T, X and Z)
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { calcCheckDigit } from './vat';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const ppsRe = /^\d{7}[A-W][ABHWTXZ]?$/;

const impl: Validator = {
  name: 'Irish Personal Number',
  localName: 'Personal Public Service Number',
  abbreviation: 'PPS',
  examples: ['6433435F', '6433435FT'],
  formats: ['nnnnnnna', 'nnnnnnnaa'],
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
    if (value.length !== 8 && value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!ppsRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value.length === 9 && 'ABH'.includes(value[8])) {
      if (
        value[7] !== calcCheckDigit(`${value.slice(0, 7)}${value.slice(8)}`)
      ) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else if (value[7] !== calcCheckDigit(value.slice(0, 7))) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
      isCompany: value[8] === 'H',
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
