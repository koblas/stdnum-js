/**
 * Sri Lankan Passport Number (ශ්‍රී ලංකා ගමන් බලපත්‍රය).
 *
 * The number has a letter prefix followed by digits, 8 characters in total.
 * Ordinary passports use a single-letter prefix followed by 7 digits, e.g.
 * N1234567. The prefix is currently 'N' and was 'M' in the past. The
 * immigration site also mentions a 'P' series. Official passports use the
 * two-letter prefix 'OL' followed by 6 digits. Diplomatic passports use 'D'.
 * Both forms are accepted: 1 letter and 7 digits, or 2 letters and 6 digits.
 *
 * History:
 *
 * - 2026-12-31 (#378): Change the local name from "ශ්රී ලංකා ගුවන් බලපත්රය" to
 *   "ශ්‍රී ලංකා ගමන් බලපත්‍රය".
 * - 2026-11-10, 1.16.0 (#175): Added.
 *
 * Source
 *   https://www.immigration.gov.lk/pages_e.php?id=7
 *   https://en.wikipedia.org/wiki/Sri_Lankan_passport
 *   https://www.torontoslcg.org/ottawa2/index.php?option=com_content&view=article&id=509&Itemid=106
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -./,');
}

const idRegexp = /^(?:[A-Z]\d{7}|[A-Z]{2}\d{6})$/;

const impl: Validator = {
  name: 'Sri Lankan Passport Number',
  localName: 'ශ්‍රී ලංකා ගමන් බලපත්‍රය',
  abbreviation: 'Passport',
  examples: ['N1234567', 'OL123456'],
  formats: ['acnnnnnn'],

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

    const match = value.match(idRegexp);
    if (!match) {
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
