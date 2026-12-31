/**
 * Postleitzahl (Austrian postal code).
 *
 * The code has four digits. The first digit is the region, from 1 (Vienna) to 9
 * (Carinthia and East Tyrol).
 *
 * Whether the code is in use isn't checked, because the list changes over time.
 * python-stdnum does check it, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://data.rtr.at/api/v1/tables/plz.json (all codes, from the Austrian
 *     regulator RTR)
 *   https://en.wikipedia.org/wiki/Postal_codes_in_Austria (regions)
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Austrian Postal Code',
  localName: 'Postleitzahl',
  abbreviation: 'PLZ',
  examples: ['1010'],
  formats: ['nnnn'],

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
    if (value.length !== 4) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value.startsWith('0')) {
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
