/**
 * Ethiopian Passport Number (የኢትዮጵያ ፓስፖርት).
 *
 * The number has the letter E, then an optional second letter (such as P on
 * modern e-passports), then 6 or 7 digits. Older passports (post-1990) have E
 * followed by 6 digits. Modern biometric e-passports often have EP followed by
 * 7 digits.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://www.ecoi.net/en/document/1254536.html
 *   https://en.wikipedia.org/wiki/Ethiopian_passport
 *   https://www.consilium.europa.eu/prado/en/ETH-AD-01001/index.html
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^E[A-Z]?\d{6,7}$/;

const impl: Validator = {
  name: 'Ethiopian Passport Number',
  localName: 'የኢትዮጵያ ፓስፖርት',
  abbreviation: 'PASSPORT',
  examples: ['E123456', 'EP1234567'],
  formats: ['Ennnnnn', 'Ennnnnnn', 'Eannnnnn', 'Eannnnnnn'],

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
