/**
 * ANUM (Közösségi adószám, Hungarian VAT number).
 *
 * The ANUM is the Hungarian VAT (Közösségi adószám) number. It is a taxpayer
 * registration number that has 8 digits and includes a check digit based on a
 * weighted sum.
 *
 * History:
 *
 * - 2026-12-28, 1.18.2 (#329): Change the English name from "Hugarian VAT
 *   Number" to "Hungarian VAT Number".
 * - 2021-01-08, 0.2.6 (aebc93e): Added.
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'HU');
}

const impl: Validator = {
  name: 'Hungarian VAT Number',
  localName: 'Közösségi Adószám',
  abbreviation: 'ANUM',
  examples: ['12892312'],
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
      modulus: 10,
      weights: [9, 7, 3, 1, 9, 7, 3, 1],
    });

    if (sum !== 0) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: true,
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
