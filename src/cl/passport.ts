/**
 * Chilean Passport Number (Pasaporte chileno).
 *
 * Until 2013 the passport number was the same as the RUN national ID: 7-8
 * digits plus a check digit (0-9 or K). Biometric passports (since 2013) often
 * have an optional letter prefix followed by digits. No official source gives
 * an exact fixed pattern, so the validator accepts a wide range: an optional
 * leading letter, 6-9 digits and an optional trailing check character.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/Chilean_passport
 *   https://en.wikipedia.org/wiki/Unique_National_Role
 *   https://regulaforensics.com/blog/chile-id-card-processing/
 *   https://www.consilium.europa.eu/prado/en/CHL-AS-01001/index.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^[A-Z]?\d{6,9}[0-9K]?$/;

const impl: Validator = {
  name: 'Chilean Passport Number',
  localName: 'Pasaporte chileno',
  abbreviation: 'Passport',
  examples: ['12345678', 'A1234567'],
  formats: [
    'cnnnnnnc',
    'cnnnnnc',
    'cnnnnnnnc',
    'nnnnnn',
    'cnnnnnnnnc',
    'annnnnnnnnc',
  ],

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

    if (value.length < 6 || value.length > 11) {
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
