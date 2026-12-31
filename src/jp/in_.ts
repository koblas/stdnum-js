/**
 * IN (個人番号, kojin bangō, Japanese Individual Number, "My Number").
 *
 * The number is given to everyone registered as a resident of Japan. It has 12
 * digits, the last one a check digit, and holds no personal information.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#310): Added.
 *
 * Source
 *   https://laws.e-gov.go.jp/law/426M60000008085 (article 5)
 *   https://en.wikipedia.org/wiki/Individual_Number
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Japanese Individual Number',
  localName: '個人番号 (kojin bangō)',
  abbreviation: 'IN',
  examples: ['123456789018'],
  formats: ['nnnn nnnn nnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 4, 8).join(' ');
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

    const [front, check] = strings.splitAt(value, -1);
    const sum = weightedSum(front, {
      modulus: 11,
      weights: [6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
    });

    if (String(((11 - sum) % 11) % 10) !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
