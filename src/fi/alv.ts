/**
 * ALV nro (Arvonlisäveronumero, Finnish VAT number).
 *
 * The number has 8 digits and includes a check digit based on a weighted sum.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Arvonlisäveronumero
 *   Mervärdesskattenummer" to "Arvonlisäveronumero, Mervärdesskattenummer".
 * - 2021-01-06, 0.2.6 (48eeb2b): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' ');
  if (err !== null) {
    return [value, err];
  }
  if (value.startsWith('FI')) {
    return [value.slice(2), null];
  }
  return [value, null];
}

const impl: Validator = {
  name: 'Finnish VAT Number',
  localName: 'Arvonlisäveronumero, Mervärdesskattenummer',
  abbreviation: 'ALV nro',
  examples: ['20774740'],
  formats: ['nnnnnnnn'],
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
    if (value.length !== 8) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const sum = weightedSum(value, {
      modulus: 11,
      weights: [7, 9, 10, 5, 8, 4, 2, 1],
    });
    if (sum !== 0) {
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
