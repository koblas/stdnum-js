/**
 * National ID Card Number
 *
 * The National ID Card Number is shown on the ID card of the R.O.C., the
 * household certificate, and the passport.
 *
 * The number has ten characters: one letter followed by nine digits. The letter
 * is the area code of the municipality, county or city where the person applies
 * for household registration. The first digit shows gender: “1” for males and
 * “2” for females. The last digit is a check digit.
 *
 * A UI Number issued from January 2, 2021 has the same layout. It differs only
 * in how it codes gender.
 *
 * Check digit:
 *
 * The check digit is the last digit. First change the letter into a number
 * with two digits:
 *
 *   A 10   B 11   C 12   D 13   E 14   F 15   G 16   H 17   I 34
 *   J 18   K 19   L 20   M 21   N 22   O 35   P 23   Q 24   R 25
 *   S 26   T 27   U 28   V 29   W 32   X 30   Y 31   Z 33
 *
 * Take the first digit of that number, and add 9 times its second digit.
 * Then multiply the 9 digits of the ID number, from left to right, by the
 * weights 8, 7, 6, 5, 4, 3, 2, 1, 1, and add the products. The last of
 * these 9 digits is the check digit. Divide the total by 10. The number is
 * valid when the remainder is 0.
 *
 * History:
 *
 * - 2023-12-04, 1.10.2 (e1aae3a): Accept the gender digits 8 and 9, and correct
 *   the check digit calculation.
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

function clean(input: string) {
  return strings.cleanUnicode(input, ' -');
}

// ID Encoding alphabet
//
// A: 10    B: 11    C: 12    D: 13    E: 14    F: 15    G: 16    H: 17    I: 34
// J: 18    K: 19    L: 20    M: 21    N: 22    O: 35    P: 23    Q: 24    R: 25
// S: 26    T: 27    U: 28    V: 29    W: 32    X: 30    Y: 31    Z: 33
//
export const ALPHABET = '0123456789ABCDEFGHJKLMNPQRSTUVXYWZIO';

const impl = {
  localName: '中華民國國民身分證',
  abbreviation: 'NATID',
  name: 'National ID Number',
  examples: ['A200501505'],
  formats: ['annnnnnnnn'],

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
    if (!/[1-28-9]/.test(gender)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!strings.isdigits(code)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    if (!strings.isdigits(check)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const leading = ALPHABET.indexOf(issuer) - 10;
    const sum =
      weightedSum(`${gender}${code}${check}`, {
        weights: [8, 7, 6, 5, 4, 3, 2, 1, 1],
        alphabet: ALPHABET,
        modulus: 10,
      }) +
      Math.floor(leading / 10 + 1) +
      leading * 9;
    if (sum % 10 !== 0) {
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
