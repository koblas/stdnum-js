/**
 * Tanzanian Passport Number (Pasipoti ya Tanzania).
 *
 * There are three documented forms. The older 5-year passport has a letter
 * followed by 7 digits (e.g. A1234567). The 10-year passport has 2 letters
 * followed by 6 digits (e.g. AB123456). Newer numbers have 3 letters followed by
 * 6 digits (e.g. ABC123456).
 *
 * History:
 *
 * - 2026-12-31 (#367): Accept three letters and six digits.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://danskebank.fi/-/media/pdf/danske-bank/fi/en/national-identifier-list-final.pdf (2 or 3 letters)
 *   https://en.wikipedia.org/wiki/Tanzanian_passport
 *   https://www.refworld.org/docid/57dfa00c4.html
 *   https://knowledge.broadcom.com/external/article/159954/detect-passport-numbers-for-one-or-more.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z]\d{7}$|^[A-Z]{2,3}\d{6}$/;

const impl: Validator = {
  name: 'Tanzanian Passport Number',
  localName: 'Pasipoti ya Tanzania',
  abbreviation: 'PASSPORT',
  examples: ['A1234567', 'AB123456', 'ABC123456'],
  formats: ['acnnnnnn', 'aaannnnnn'],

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

    if (value.length < 8 || value.length > 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    const match = value.match(idRegexp);
    if (!match) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
