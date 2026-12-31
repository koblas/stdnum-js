/**
 * Postcode (Dutch postal code).
 *
 * Four digits and two letters, written as "2601 DC". The letters SA, SD and SS
 * are never used. The country prefix NL is optional. Whether the code is in use
 * isn't checked.
 *
 * 0001 to 0999 are for Bonaire, Sint Eustatius and Saba. python-stdnum rejects
 * these, see https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://zoek.officielebekendmakingen.nl/stcrt-2025-13802.pdf (0001 to 0999)
 *   https://en.wikipedia.org/wiki/Postal_codes_in_the_Netherlands
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'NL');
}

const impl: Validator = {
  name: 'Dutch Postal Code',
  localName: 'Postcode',
  abbreviation: 'Postcode',
  examples: ['2601DC'],
  formats: ['nnnn aa'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 4).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 6) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^\d{4}[A-Z]{2}$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (/^0000|(SA|SD|SS)$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
