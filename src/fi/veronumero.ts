/**
 * Veronumero (Finnish individual tax number).
 *
 * The number identifies a worker on a Finnish construction site or in a shipyard
 * and is printed on the worker's photo ID badge. It has 12 digits and says
 * nothing about the holder's age, sex or date of birth. It is not the personal
 * identity code (HETU). No check digit is known, so only the length and the
 * digits are checked.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#317): Added.
 *
 * Source
 *   https://www.vero.fi/en/detailed-guidance/guidance/48791/individual-tax-numbers-and-the-public-tax-number-register2/
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Finnish Individual Tax Number',
  localName: 'Veronumero',
  abbreviation: 'Veronumero',
  examples: ['123456789123'],
  formats: ['nnnnnnnnnnnn'],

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
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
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
