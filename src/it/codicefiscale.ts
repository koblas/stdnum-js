/**
 * Codice Fiscale (Italian tax code for individuals).
 *
 * The Codice Fiscale identifies individuals residing in Italy with a code of 16
 * letters and digits. For non-individuals it has 11 digits and matches the
 * Imposta sul valore aggiunto. A person can also have a temporary code of 11
 * digits, so an 11-digit code doesn't show who the holder is.
 *
 * The 16 character code has three characters derived from the person's last
 * name and three from the person's first name. Then come five that hold the
 * person's gender and birth date, four that represent the person's place of
 * birth and one check letter.
 *
 * Check digit:
 *
 * The 11-digit code is checked the same way as it/iva, with the Luhn algorithm.
 *
 * In the 16-character code the last character is the check letter. It is
 * calculated from the first 15 characters. Count the positions from the left,
 * starting at 1.
 *
 * In the even positions (2, 4, 6 and so on), a digit counts as its own value.
 * A letter counts as 0 for A, 1 for B, 2 for C, and so on to 25 for Z.
 *
 * In the odd positions (1, 3, 5 and so on), each character counts as the value
 * in this table:
 *
 *   0 or A  1    5 or F 13    K  2    P  3    U 16    Z 23
 *   1 or B  0    6 or G 15    L  4    Q  6    V 10
 *   2 or C  5    7 or H 17    M 18    R  8    W 22
 *   3 or D  7    8 or I 19    N 20    S 12    X 25
 *   4 or E  9    9 or J 21    O 11    T 14    Y 24
 *
 * Add the 15 values. Divide the sum by 26 and take the remainder. The remainder
 * gives the check letter: 0 is A, 1 is B, and so on to 25, which is Z.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-11-10, 1.16.0 (#231): Check the birth date.
 * - 2026-11-10, 1.16.0 (#225): Accept the 11-digit form for non-individuals.
 * - 2021-03-22, 0.2.14 (930a532): Added.
 *
 * Source
 *   https://it.m.wikipedia.org/wiki/Codice_fiscale
 *   https://telematici.agenziaentrate.gov.it/VerificaCF/Scegli.jsp (temporary codes)
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/it/codicefiscale.py
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import * as iva from './iva';

const checkRe =
  /^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST]{1}[0-9LMNPQRSTUV]{2}[A-Z]{1}[0-9LMNPQRSTUV]{3}[A-Z]{1}$/;

const CHECK_CODE_ODD: Record<string, number> = {
  0: 1,
  1: 0,
  2: 5,
  3: 7,
  4: 9,
  5: 13,
  6: 15,
  7: 17,
  8: 19,
  9: 21,
  A: 1,
  B: 0,
  C: 5,
  D: 7,
  E: 9,
  F: 13,
  G: 15,
  H: 17,
  I: 19,
  J: 21,
  K: 2,
  L: 4,
  M: 18,
  N: 20,
  O: 11,
  P: 3,
  Q: 6,
  R: 8,
  S: 12,
  T: 14,
  U: 16,
  V: 10,
  W: 22,
  X: 25,
  Y: 24,
  Z: 23,
};

const CHECK_CODE_EVEN: Record<string, number> = {
  0: 0,
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  E: 4,
  F: 5,
  G: 6,
  H: 7,
  I: 8,
  J: 9,
  K: 10,
  L: 11,
  M: 12,
  N: 13,
  O: 14,
  P: 15,
  Q: 16,
  R: 17,
  S: 18,
  T: 19,
  U: 20,
  V: 21,
  W: 22,
  X: 23,
  Y: 24,
  Z: 25,
};

const CHECK_CODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -:');
}

// Digits in the date may be replaced by letters (omocodia)
function dateDigit(c: string): number {
  const idx = 'LMNPQRSTUV'.indexOf(c);

  return idx === -1 ? parseInt(c, 10) : idx;
}

// Check the birth date (day + 40 for women); the year is taken from
// 1920 to 2019, as python-stdnum does
function validBirthDate(value: string): boolean {
  const yy = dateDigit(value[6]) * 10 + dateDigit(value[7]);
  const month = 'ABCDEHLMPRST'.indexOf(value[8]) + 1;
  const day = (dateDigit(value[9]) * 10 + dateDigit(value[10])) % 40;
  const year = yy < 20 ? 2000 + yy : 1900 + yy;

  return isValidDate(String(year), String(month), String(day));
}

const impl: Validator = {
  name: 'Italian Tax Code',
  localName: 'Codice Fiscale',
  abbreviation: 'CF',
  examples: ['RCCMNL83S18D969H', '01234560017'],
  formats: ['aaaaaaccaccaccca', 'nnnnnnnnnnn'],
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
    if (value.length === 11) {
      // Non-individuals use their Partita IVA
      const result = iva.validate(value);

      return result.isValid
        ? { ...result, isIndividual: true, isCompany: true }
        : result;
    }
    if (value.length !== 16) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!checkRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, -1);

    const sum = front
      .split('')
      .reduce(
        (acc, v, idx) =>
          (acc + (idx % 2 === 1 ? CHECK_CODE_EVEN[v] : CHECK_CODE_ODD[v])) % 26,
        0,
      );

    if (CHECK_CODE_CHARS[sum] !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }
    if (!validBirthDate(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
