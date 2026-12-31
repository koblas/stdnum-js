/**
 * UI Number
 *
 * The UI Number is shown on the “R.O.C. (Taiwan) Resident Certificate,” “Exit &
 * Entry Permit Taiwan Republic of China,” or the “R.O.C. (Taiwan) UI No. Basic
 * Information Form.”
 *
 * A UI Number issued by January 1, 2021 has ten characters: two letters
 * followed by eight digits. The first letter is the area code of the
 * municipality, county or city that issued the UI Number. The second letter
 * shows gender: “A” or “C” for males, and “B” or “D” for females. The last
 * digit is a check digit. This kind of UI Number will be invalidated from
 * January 1, 2031.
 *
 * A UI Number issued from January 2, 2021 has ten characters: one letter
 * followed by nine digits. The letter is the area code of the municipality,
 * county or city that issued the UI Number. The first digit shows gender: “8”
 * for males and “9” for females. The last digit is a check digit.
 *
 * Check digit:
 *
 * The check digit is the last digit. All ten characters take part. A digit
 * counts as its own value. A letter stands for a two-digit number:
 *
 *   A 10   B 11   C 12   D 13   E 14   F 15   G 16   H 17   I 34
 *   J 18   K 19   L 20   M 21   N 22   O 35   P 23   Q 24   R 25
 *   S 26   T 27   U 28   V 29   W 32   X 30   Y 31   Z 33
 *
 * Split the number of the first letter into its two digits. Multiply the first
 * of them by 1 and the second by 9. Multiply the second character by 8. If the
 * second character is a letter, use its whole number from the table. Multiply
 * the next seven digits by 7, 6, 5, 4, 3, 2 and 1, from left to right.
 * Multiply the check digit by 1.
 *
 * Add the products. The number passes when the sum can be divided by 10 with
 * no remainder. To find the check digit, add the products without the check
 * digit, divide the sum by 10 and take the remainder. Subtract the remainder
 * from 10. A result of 10 gives the check digit 0.
 *
 * History:
 *
 * - 2026-12-26, 1.17.6 (#291): Accept the format used since 2021.
 * - 2023-12-04, 1.10.2 (e1aae3a): Require the second character to be A, B, C or
 *   D, and correct the check digit calculation.
 * - 2023-06-30, 1.6.4 (84e2279): Added.
 *
 * Sources:
 *   https://www.mof.gov.tw/Eng/download/16968
 *   https://en.wikipedia.org/wiki/National_identification_card_(Taiwan)
 *
 * PERSON
 */

import { ValidateReturn } from '../types';
import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { ALPHABET } from './natid';

function clean(input: string) {
  return strings.cleanUnicode(input, ' -');
}

const impl = {
  name: 'UI Number',
  localName: '中華民國國民身分證',
  abbreviation: 'UI',
  examples: ['AB00501503', 'A800000014'],
  formats: ['aannnnnnnn', 'annnnnnnnn'],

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
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const [issuer, gender, code, check] = strings.splitAt(value, 1, 2, 9);

    if (!strings.isalpha(issuer)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    // A-D until January 1, 2021, 8 and 9 since then
    if (!/[A-D89]/.test(gender)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!strings.isdigits(code)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!strings.isdigits(check)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // The issuer counts as the two digits of its value, 10 to 35
    const sum = weightedSum(
      `${ALPHABET.indexOf(issuer)}${gender}${code}${check}`,
      {
        weights: [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1],
        alphabet: ALPHABET,
        modulus: 10,
      },
    );
    if (sum !== 0) {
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
export default impl;
