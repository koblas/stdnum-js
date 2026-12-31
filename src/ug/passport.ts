/**
 * Ugandan Passport Number (Passapooti ya Uganda).
 *
 * The Danske Bank national identifier list describes the number as '8 or 9
 * digits' in one of three forms. They are X9999999 (one letter and seven
 * digits), XX999999 (two letters and six digits) and X99999999 (one letter and
 * eight digits). Diplomatic passports use a 'DA' prefix. So the number has one
 * or two Latin letters followed by 6-8 digits, and 8 or 9 characters in total.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://danskebank.fi/-/media/pdf/danske-bank/fi/en/national-identifier-list-final.pdf
 *   https://www.idanalyzer.com/solutions/supported-documents/ug.html
 *   https://en.wikipedia.org/wiki/Ugandan_passport
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z]\d{7}$|^[A-Z]{2}\d{6}$|^[A-Z]\d{8}$/;

const impl: Validator = {
  name: 'Ugandan Passport Number',
  localName: 'Passapooti ya Uganda',
  abbreviation: 'PASSPORT',
  examples: ['B1234567', 'DA123456'],
  formats: ['acnnnnnn', 'annnnnnnn'],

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
