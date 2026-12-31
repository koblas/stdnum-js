/**
 * Postnummer (Swedish postal code).
 *
 * Five digits, written as "114 18". The first digit is the region and is never
 * 0. The country prefix SE is optional. Whether the code is in use isn't
 * checked.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://shop-prod.postnord.com/siteassets/pdf/faktablad/postnummersystemet-i-sverige-171213.pdf
 *   https://en.wikipedia.org/wiki/Postal_codes_in_Sweden
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'SE');
}

const impl: Validator = {
  name: 'Swedish Postal Code',
  localName: 'Postnummer',
  abbreviation: 'Postnr.',
  examples: ['11418'],
  formats: ['nnn nn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 5) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value) || value.startsWith('0')) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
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
