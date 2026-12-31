/**
 * United States Passport Number (United States Passport).
 *
 * U.S. passport books from before 2021 have a nine-digit number with no
 * letters. The Next Generation Passport (NGP), issued since 2021, has one Latin
 * letter followed by eight digits (9 characters in total). Both formats are
 * still valid and in use.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://travel.state.gov/content/travel/en/passports/passport-help/next-generation-passport.html
 *   https://travel.state.gov/en/passports/apply/help/security-design.html
 *   https://legalclarity.org/us-passport-number-format-digits-types-and-location/
 *   https://travel.state.gov/content/travel/en/passports/passport-help/next-generation-passport.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

// Support both old (9 digits) and new Next Generation (1 letter + 8 digits) formats
const idRegexp = /^\d{9}$|^[A-Z]\d{8}$/;

const impl: Validator = {
  name: 'United States Passport Number',
  localName: 'United States Passport',
  abbreviation: 'Passport',
  examples: ['123456789', 'A12345678'],
  formats: ['cnnnnnnnn'],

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

    if (value.length !== 9) {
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
