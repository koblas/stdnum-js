/**
 * RTN (ABA routing transit number).
 *
 * The number identifies a bank or another organization in US payments. It has
 * nine digits, the last of which is a check digit. The first two digits must be
 * in a series that the American Bankers Association has given out:
 *
 *   00 US government, 01-12 banks, 21-32 thrift institutions (no new ones since
 *   1985), 61-72 electronic transaction identifiers and 80 traveler's checks
 *
 * python-stdnum doesn't check the series, see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#316): Added.
 *
 * Source
 *   https://www.aba.com/news-research/analysis-guides/routing-number-policy-procedures
 *   https://en.wikipedia.org/wiki/ABA_routing_transit_number (check digit)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const SERIES = /^(0\d|1[0-2]|2[1-9]|3[0-2]|6[1-9]|7[0-2]|80)/;

const impl: Validator = {
  name: 'US Bank Routing Number',
  localName: 'ABA Routing Transit Number',
  abbreviation: 'RTN',
  examples: ['123456780'],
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
    if (!SERIES.test(value)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // The check digit has weight 1, so a valid number adds up to 0
    const sum = weightedSum(value, { weights: [3, 7, 1], modulus: 10 });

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
