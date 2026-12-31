/**
 * Nepalese Passport Number (नेपाली राहदानी).
 *
 * The number has 8 digits (e.g. 08123456), or the letters PA or BA followed by 7
 * digits (e.g. PA1234567). A list from the government of Nepal has numbers of
 * both kinds. It doesn't say which passports have the letters.
 *
 * Source
 *   https://giwmscdntwo.gov.np/media/pdf_upload/Passport%20List%2013%20Feb_1mzczns.pdf
 *   https://en.wikipedia.org/wiki/Nepalese_passport
 *   https://kathmandupost.com/national/2021/11/17/nepal-to-start-issuing-e-passports-from-today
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
