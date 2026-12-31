/**
 * Armenian Passport Number (Հայաստանի անձնագիր).
 *
 * The Armenian biometric (ordinary) passport number usually has two uppercase
 * letters followed by seven digits. Ordinary passports commonly use the 'AN'
 * prefix. The MRZ document-number field has 9 alphanumeric characters, which
 * fits a serial of 2 letters and 7 digits.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Հայաստան անձնագիր" to
 *   "Հայաստանի անձնագիր".
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/Armenian_passport
 *   https://travel.state.gov/content/travel/en/us-visas/Visa-Reciprocity-and-Civil-Documents-by-Country/Armenia.html
 *   https://trustdochub.com/en/product/armenian-passport-validity/
 *   https://www.mfa.am/en/passport/
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z]{2}\d{7}$/;

const impl: Validator = {
  name: 'Armenian Passport Number',
  localName: 'Հայաստանի անձնագիր',
  abbreviation: 'PASSPORT',
  examples: ['AN1234567'],
  formats: ['aannnnnnn'],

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
