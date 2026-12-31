/**
 * UID (Unternehmens-Identifikationsnummer, Swiss business identifier).
 *
 * The Swiss UID identifies a business for taxation. The number has a fixed
 * "CHE" prefix followed by 9 digits, which include a check digit.
 *
 * This module only supports the "new" format. It was introduced in 2011 and
 * completely replaced the "old" 6-digit format in 2014.
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#238): Accept numbers without the CHE prefix.
 * - 2022-05-18, 1.3.7 (2c3477c): Accept numbers whose check digit is 0.
 * - 2021-01-01, 0.2.4 (d9ed1d3): Added.
 *
 * Source
 *   https://www.uid.admin.ch/
 *   https://de.wikipedia.org/wiki/Unternehmens-Identifikationsnummer
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -.');

  // The CHE prefix is often left out
  if (value.length === 9 && strings.isdigits(value)) {
    return [`CHE${value}`, err];
  }

  return [value, err];
}

const impl: Validator = {
  name: 'Swiss Business Identifier',
  localName: 'Unternehmens-Identifikationsnummer',
  abbreviation: 'UID',
  examples: ['CHE100155212'],
  formats: ['CHE-nnn.nnn.nnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    const [a, b, c, d] = strings.splitAt(value, 3, 6, 9);

    return `${a}-${b}.${c}.${d}`;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value.slice(3)) || !value.startsWith('CHE')) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [, front, check] = strings.splitAt(value, 3, -1);

    const sum = weightedSum(front, {
      modulus: 11,
      weights: [5, 4, 3, 2, 7, 6, 5, 4],
    });

    if (String((11 - sum) % 11) !== check) {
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
