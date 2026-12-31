/**
 * SEDOL (Stock Exchange Daily Official List number).
 *
 * The number identifies a security, such as a share. The London Stock Exchange
 * gives them out. It has six characters and a check digit. Numbers made before
 * March 2004 have only digits. Newer ones start with a letter, and vowels are
 * never used.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#315): Added.
 *
 * Source
 *   https://www.lseg.com/content/dam/lseg/en_us/documents/sedol/sedol-masterfile-service-and-technical-guide-v8.8.pdf
 *     (chapter 8)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Stock Exchange Daily Official List Number',
  localName: 'SEDOL',
  abbreviation: 'SEDOL',
  examples: ['B123456'],
  formats: ['ccccccn'],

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
    if (value.length !== 7) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^(\d{6}|[B-DF-HJ-NP-TV-Z][0-9B-DF-HJ-NP-TV-Z]{5})\d$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // The check digit has weight 1, so a valid number adds up to 0
    const sum = weightedSum(value, {
      weights: [1, 3, 1, 7, 3, 9, 1],
      modulus: 10,
    });

    if (sum !== 0) {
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
