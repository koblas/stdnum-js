/**
 * Nepalese Passport Number (नेपाली राहदानी).
 *
 * The number has 8 digits (e.g. 08123456), or the letters PA or BA followed by 7
 * digits (e.g. PA1234567). The list named below doesn't say which passports have
 * the letters.
 *
 * History:
 *
 * - 2026-12-31 (#366): Accept PA and BA with 7 digits.
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/Nepalese_passport
 *   https://kathmandupost.com/national/2021/11/17/nepal-to-start-issuing-e-passports-from-today
 *   A passport list published by the government of Nepal. It isn't linked here,
 *   because it has names and passport numbers of real people.
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^(\d{8}|[PB]A\d{7})$/;

const impl: Validator = {
  name: 'Nepalese Passport Number',
  localName: 'नेपाली राहदानी',
  abbreviation: 'PASSPORT',
  examples: ['08123456', 'PA1234567'],
  formats: ['nnnnnnnn', 'PAnnnnnnn', 'BAnnnnnnn'],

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
