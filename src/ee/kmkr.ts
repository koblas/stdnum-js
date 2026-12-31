/**
 * KMKR (Käibemaksukohustuslase number, Estonian VAT number).
 *
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "Käibemaksukohuslase" to
 *   "Käibemaksukohustuslase Number".
 * - 2026-12-28, 1.18.2 (#329): Change the English name from "Estronian VAT
 *   Number" to "Estonian VAT Number".
 * - 2021-01-03, 0.2.6 (b679350): Added.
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
  if (value.startsWith('EE')) {
    return [value.slice(2), null];
  }
  return [value, null];
}

const impl: Validator = {
  name: 'Estonian VAT Number',
  localName: 'Käibemaksukohustuslase Number',
  abbreviation: 'KMKR',
  examples: ['100931558'],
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

    const [front, check] = strings.splitAt(value, -1);

    const sum = weightedSum(front, {
      modulus: 10,
      weights: [3, 7, 1],
    });

    if (String((10 - sum) % 10) !== check) {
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
