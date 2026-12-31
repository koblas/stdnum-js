/**
 * Swiss Passport Number (Schweizer Pass).
 *
 * The number has eight characters and begins with an uppercase letter. The old
 * Pass 10 (2010) has the letter 'X' followed by 7 digits (e.g. X1234567). The
 * new Pass 22 (since Oct 2022) uses a scheme that is not public: 8 characters,
 * a leading letter and then a mix of digits and letters (e.g. S0A00A00). The
 * letters O and I are not used, but this validator does not reject them.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/Swiss_passport
 *   https://www.travelnews.ch/english-corner/26038-how-can-you-distinguish-between-a-zero-and-an-o-in-a-passport.html
 *   https://www.thelocal.ch/20250901/letter-or-number-how-to-decode-the-mystery-of-your-swiss-passport
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z][0-9A-Z]{7}$/;

const impl: Validator = {
  name: 'Swiss Passport Number',
  localName: 'Schweizer Pass',
  abbreviation: 'Passport',
  examples: ['X1234567', 'S0A00A00'],
  formats: ['accccccc'],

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
