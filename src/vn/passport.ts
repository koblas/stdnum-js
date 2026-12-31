/**
 * Vietnamese Passport Number (Hộ chiếu Việt Nam).
 *
 * Passports of the design issued since July 2022 have one letter followed by 8
 * digits (e.g. P00000000). Before that, the number had one letter (e.g. B, C, N)
 * and 7 digits (e.g. C1234567). Older numbers have 9 digits and no letters.
 *
 * History:
 *
 * - 2026-12-31 (#364): Accept a letter and 8 digits.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://fln.dk/media/mropbi3r/viet162.pdf (specimens of the 2022 design)
 *   https://en.wikipedia.org/wiki/Vietnamese_passport
 *   https://danskebank.fi/-/media/pdf/danske-bank/fi/en/national-identifier-list-final.pdf
 *   https://giacorp.vn/en/new/what-is-passport.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^([A-Z]\d{7,8}|\d{9})$/;

const impl: Validator = {
  name: 'Vietnamese Passport Number',
  localName: 'Hộ chiếu Việt Nam',
  abbreviation: 'Passport',
  examples: ['P00000000', 'C1234567', '123456789'],
  formats: ['annnnnnnn', 'annnnnnn', 'nnnnnnnnn'],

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
