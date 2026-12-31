/**
 * ЕДБ (Единствен даночен број, North Macedonia tax number).
 *
 * The number has 13 digits, sometimes with an added "MK" prefix.
 *
 * History:
 *
 * - 2026-12-31 (#357): Set the English name to "North Macedonia Tax Number".
 *   Set the local name to "Единствен даночен број".
 * - 2023-07-07, 1.9.3 (b874378): Added.
 *
 * Source
 *   http://www.ujp.gov.mk/en
 *
 * ENTITY/PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  // ASCII and Cyrillic prefixes
  return strings.cleanUnicode(input, ' -', ['MK', 'МК']);
}

// const validRe = /^[PCGQV]{1}00[A-Z0-9]{8}$/;

// const ALPHABET = '0123456789X';

const impl: Validator = {
  name: 'North Macedonia Tax Number',
  localName: 'Единствен даночен број',
  abbreviation: 'EDB',
  examples: ['4020990116747'],
  formats: ['nnnnnnnnnnnnn'],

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
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    // if (!validRe.test(value)) {
    //   return { isValid: false, error: new exceptions.InvalidFormat() };
    // }

    const [front, check] = strings.splitAt(value, 12);

    const sum =
      (11 -
        weightedSum(front, {
          weights: [7, 6, 5, 4, 3, 2],
          modulus: 11,
        })) %
      11;

    if (String(sum % 10) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
