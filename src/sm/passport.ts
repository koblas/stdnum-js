/**
 * Sammarinese Passport Number (Passaporto sammarinese).
 *
 * Ordinary passports issued since February 2014 have the letter O followed by
 * six digits (e.g. O123456). Older numbers have six digits and no letters.
 *
 * History:
 *
 * - 2026-12-31 (#369): Accept the letter O and six digits.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://www.consigliograndeegenerale.sm/on-line/home/in-evidenza-in-home-page/documento17063373.html (Decree 12 of 2014, article 8)
 *   https://danskebank.fi/-/media/pdf/danske-bank/fi/en/national-identifier-list-final.pdf
 *   https://en.wikipedia.org/wiki/San_Marino_passport
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^O?\d{6}$/;

const impl: Validator = {
  name: 'Sammarinese Passport Number',
  localName: 'Passaporto sammarinese',
  abbreviation: 'Passport',
  examples: ['O123456', '123456'],
  formats: ['Onnnnnn', 'nnnnnn'],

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

    if (value.length < 6 || value.length > 7) {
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
