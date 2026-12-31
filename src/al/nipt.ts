/**
 *
 * NIPT (Numri i Identifikimit për Personin e Tatueshëm, Albanian VAT number)
 *
 * The Albanian NIPT has 10 characters: a letter, 8 digits and a letter. People use their personal number (NUP), which has the same
 * structure.
 *
 * - Characters 1-2: the year of birth or registration. The letter is the
 *   decade (A is 1900-1909).
 * - Characters 3-4: the month. For people it is 1-12 for men and 51-62 for
 *   women, or 31-42 and 81-92 if they are not Albanian citizens. For
 *   businesses it depends on the district: 13-24 for Tirana, and other blocks
 *   of 12 for the other districts.
 * - Characters 5-6: the day.
 * - Characters 7-9: a serial number.
 * - Character 10: the check letter. python-stdnum does not check it.
 *
 * Check digit:
 *
 * The check letter is the 10th character. Each letter has a value: W is 0, A
 * is 1, B is 2 and so on up to V, which is 22. Take the value of the first
 * letter. Multiply the 8 digits, from left to right, by the weights 1, 2, 3,
 * 4, 5, 6, 7, 8. Add the first letter's value and the 8 products. Divide the
 * sum by 23 and take the remainder. The check letter is the letter with that
 * value.
 *
 * Two other letters are also accepted:
 *
 * - When the remainder is 0, the check letter can be A as well as W.
 * - When characters 3-4 can be a person's month (1-12, 31-42, 51-62 or
 *   81-92), the check letter can also come from the same calculation with the
 *   weights 2, 3, 4, 5, 6, 7, 8, 9.
 *
 * History:
 *
 * - 2026-12-26, 1.17.6 (#289): Accept the birth months of women and foreign
 *   citizens, check the check letter.
 * - 2023-06-30, 1.6.3 (e0344f4): Accept the first letters A to M, and check the
 *   birth date.
 * - 2020-11-18, 0.0.2 or earlier (f66019f): Added.
 *
 * Sources:
 *
 * Decision 827 of 2003 of the Council of Ministers, as amended in 2019
 * (personal numbers, with the check letter):
 * https://qbz.gov.al/eli/vendim/2003/12/11/827
 * https://qbz.gov.al/eli/vendim/2019/04/17/219
 *
 * OECD (business numbers, with the months):
 * https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Albania-TIN.pdf
 *
 * https://en.wikipedia.org/wiki/VAT_identification_number
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { ValidateReturn, Validator } from '../types';
import { strings, isValidDate, weightedSum } from '../util';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  // eslint-disable-next-line prefer-const
  let [value, err] = strings.cleanUnicode(input, ' ');

  if (err) {
    return [value, err];
  }

  if (value.startsWith('AL')) {
    value = value.substring(2);
  } else if (value.startsWith('(AL)')) {
    value = value.substring(4);
  }

  return [value, null];
}

// Remainder 0 is W
const CHECK_LETTERS = 'WABCDEFGHIJKLMNOPQRSTUV';

// Added to the month of birth: men, women, foreign men, foreign women
const PERSON_MONTH_OFFSETS = [0, 50, 30, 80];

function personMonth(code: number): number | undefined {
  return PERSON_MONTH_OFFSETS.map(offset => code - offset).find(
    month => month >= 1 && month <= 12,
  );
}

function checkLetters(value: string, isPerson: boolean): string[] {
  const remainder = (weights: number[]) =>
    (CHECK_LETTERS.indexOf(value[0]) +
      weightedSum(value.slice(1, 9), { weights, modulus: 23 })) %
    23;

  const current = remainder([1, 2, 3, 4, 5, 6, 7, 8]);
  const letters = [CHECK_LETTERS[current]];

  if (current === 0) {
    // Some business numbers (seen from 2012 on) have A here
    letters.push('A');
  }
  if (isPerson) {
    // Identity cards issued before 2010 can have a letter with these weights
    letters.push(CHECK_LETTERS[remainder([2, 3, 4, 5, 6, 7, 8, 9])]);
  }

  return letters;
}

const impl: Validator = {
  name: 'Albanian VAT Number',
  localName: 'Numri i Identifikimit për Personin e Tatueshëm',
  abbreviation: 'NIPT',
  examples: ['J91402501L'],
  formats: ['annnnnnnna'],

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

  /**
   * Check if the number is a valid Albanian NIPT number.
   * This checks the length, formatting, date and check letter.
   */
  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[A-M]\d{8}[A-Z]$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    const [ccode, ydigit, monthCode, day, , check] = strings.splitAt(
      value,
      1,
      2,
      4,
      6,
      9,
    );
    const yearVal = ccode.charCodeAt(0) - 65;
    const year = 1900 + yearVal * 10 + parseInt(ydigit, 10);

    // The same code can be a person's month or a business's month
    const code = parseInt(monthCode, 10);
    const businessMonth = ((code - 1) % 12) + 1;
    const birthMonth = personMonth(code);
    if (
      ![businessMonth, birthMonth].some(
        month =>
          month !== undefined && isValidDate(String(year), String(month), day),
      )
    ) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    if (!checkLetters(value, birthMonth !== undefined).includes(check)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
