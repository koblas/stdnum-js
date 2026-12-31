/**
 * Andorran Passport Number (Passaport andorrà).
 *
 * The number has one uppercase letter followed by 7 digits. Official documents
 * give the Andorran passport number as a capital 'O' plus seven digits (e.g.
 * O1234567). Any letter is accepted as the prefix, to allow for variants and
 * older issues.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://www.morabanc.ad/en/morablog/the-andorran-passport-the-most-secure-passport-in-the-world/
 *   https://en.wikipedia.org/wiki/Andorran_passport
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z]\d{7}$/;

const impl: Validator = {
  name: 'Andorran Passport Number',
  localName: 'Passaport andorrà',
  abbreviation: 'Passport',
  examples: ['O1234567'],
  formats: ['annnnnnn'],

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
