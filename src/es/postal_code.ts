/**
 * Código Postal (Spanish postal code).
 *
 * The code has five digits. The first two are the province, 01 to 50, or 51 for
 * Ceuta and 52 for Melilla. Whether the code is in use isn't checked.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.boe.es/eli/es/o/1984/01/23/(3) (article 2)
 *   https://www.boe.es/eli/es/o/1995/09/27/(1) (Ceuta and Melilla)
 *   https://en.wikipedia.org/wiki/Postal_codes_in_Spain (list of provinces)
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const PROVINCE = /^(0[1-9]|[1-4]\d|5[0-2])/;

const impl: Validator = {
  name: 'Spanish Postal Code',
  localName: 'Código Postal',
  abbreviation: 'CP',
  examples: ['28013'],
  formats: ['nnnnn'],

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
    if (value.length !== 5) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!PROVINCE.test(value)) {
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
