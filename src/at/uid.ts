/**
 *
 * UID (Umsatzsteuer-Identifikationsnummer, Austrian VAT number).
 *
 * The Austrian UID has 9 characters: the letter U followed by 8 digits. AT may
 * come before it. The last digit is a check digit.
 *
 * Check digit:
 *
 * The last digit is the check digit. The calculation is like Luhn, with 4 added
 * to the sum. Take the 7 digits after the U. Double the 2nd, 4th and 6th of
 * them. When a result has two digits, add them together. Add these results, the
 * other four digits and 4. Divide the sum by 10 and take the remainder. The
 * check digit is 10 minus the remainder. A remainder of 0 gives the check digit
 * 0.
 *
 * History:
 *
 * - 2020-11-19, 0.0.2 or earlier (fa91743): Added.
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { luhnChecksumValue } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -./');

  if (err) {
    return [value, err];
  }
  if (value.startsWith('AT')) {
    return [value.slice(2), null];
  }

  return [value, null];
}

const impl: Validator = {
  name: 'Austrian VAT Number',
  localName: 'Umsatzsteuer-Identifikationsnummer',
  abbreviation: 'UID',
  examples: ['U13585627'],
  formats: ['Unnnnnnnn'],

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
    if (!value.startsWith('U') || !strings.isdigits(value.slice(1))) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [, front, check] = strings.splitAt(value, 1, 8);

    const digit = String((16 - luhnChecksumValue(front)) % 10);

    if (check !== digit) {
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
