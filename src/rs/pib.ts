/**
 * PIB (Poreski Identifikacioni Broj, Serbian tax identification number).
 *
 * The Serbian tax identification number has 9 digits. The last digit is a check
 * digit.
 *
 * History:
 *
 * - 2021-03-30, 0.3.0 (2e8f157): Added.
 *
 * Source
 *    https://en.wikipedia.org/wiki/VAT_identification_number
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { mod11mod10Validate } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -.', 'RS');
}

const impl: Validator = {
  name: 'Serbian Tax Identification Number',
  localName: 'Poreski Identifikacioni Broj',
  abbreviation: 'PIB',
  examples: ['101134702'],
  formats: ['nnnnnnnnn'],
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
    if (value.length !== 9) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (!mod11mod10Validate(value)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: false,
      isCompany: true,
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
