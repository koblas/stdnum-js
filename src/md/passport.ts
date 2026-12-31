/**
 * Moldovan Passport Number (Pașaport moldovenesc).
 *
 * The Moldovan passport number has one or two letters followed by six or
 * seven digits (e.g. AB1234567, A1234567, AB123456).
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://sanctionslist.ofac.treas.gov/Home/SdnList (OFAC SDN list: format cross-check)
 *   https://en.wikipedia.org/wiki/Moldovan_passport
 *   https://mfa.gov.md/en/content/biometric-passport
 *   https://www.consilium.europa.eu/prado/en/prado-documents/mda/a/docs-per-category.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z]{1,2}\d{6,7}$/;

const impl: Validator = {
  name: 'Moldovan Passport Number',
  localName: 'Pașaport moldovenesc',
  abbreviation: 'Passport',
  examples: ['A1234567', 'AB123456', 'AB1234567'],
  formats: ['acnnnnnn', 'aannnnnnn', 'annnnnn'],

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

    if (value.length < 7 || value.length > 9) {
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
