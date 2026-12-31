/**
 * WKN (Wertpapierkennnummer, German securities number).
 *
 * The number identifies a security, such as a share. It has six digits or
 * letters, but never the letters I and O. There is no check digit, so only the
 * format is checked.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#316): Added.
 *
 * Source
 *   https://www.wmdatenservice.com/en/wkn-isin/overview
 *   https://en.wikipedia.org/wiki/Wertpapierkennnummer (I and O)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'German Securities Number',
  localName: 'Wertpapierkennnummer',
  abbreviation: 'WKN',
  examples: ['A0B1C2'],
  formats: ['cccccc'],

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
    if (value.length !== 6) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[0-9A-HJ-NP-Z]{6}$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
