/**
 * Indian Passport Number (भारतीय पासपोर्ट).
 *
 * The number has one letter followed by seven digits (e.g. K1234567). E-passports
 * have two letters followed by six digits (e.g. AB123456). Several sources say
 * that the first and last digits are by convention not zero. No documented
 * validation rule requires this, so any digits are accepted.
 *
 * History:
 *
 * - 2026-12-31 (#368): Accept e-passports with two letters.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://gulfnews.com/uae/indian-epassport-with-chip-in-uae-should-all-indian-expats-change-their-regular-passports-now-1.500324036 (e-passports)
 *   https://www.khaleejtimes.com/uae/e-passports-indian-all-you-need-to-know (e-passports)
 *   https://www.geeksforgeeks.org/dsa/how-to-validate-indian-passport-number-using-regular-expression/
 *   https://en.wikipedia.org/wiki/Indian_passport
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^([A-Z]\d{7}|[A-Z]{2}\d{6})$/;

const impl: Validator = {
  name: 'Indian Passport Number',
  localName: 'भारतीय पासपोर्ट',
  abbreviation: 'Passport',
  examples: ['K1234567', 'AB123456'],
  formats: ['annnnnnn', 'aannnnnn'],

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
