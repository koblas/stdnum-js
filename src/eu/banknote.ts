/**
 * Euro banknote serial number.
 *
 * The number has 12 characters: a letter and 11 digits on the first series, two
 * letters and 10 digits on the Europa series. The last digit is a check digit:
 * with the ASCII code for each letter, all characters add up to a multiple of 9.
 *
 * The first letter gives the central bank or the printing works. A, I, K, O and
 * Q are not accepted there.
 *
 * Source
 *   https://www.ecb.europa.eu/euro/banknotes/current/design/html/index.en.html
 *     (structure)
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/eu/banknote.py
 *     (first letters and check digit, as the ECB doesn't seem to publish them)
 *
 * OTHER
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Euro Banknote Serial Number',
  localName: 'Euro Banknote Serial Number',
  abbreviation: 'Banknote',
  examples: ['P12345678901', 'PA1234567898'],
  formats: ['annnnnnnnnnn', 'aannnnnnnnnn'],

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
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[A-Z][0-9A-Z]\d{10}$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if ('AIKOQ'.includes(value[0])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = [...value].reduce(
      (acc, c) => acc + (strings.isdigits(c) ? Number(c) : c.charCodeAt(0)),
      0,
    );

    if (sum % 9 !== 0) {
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
