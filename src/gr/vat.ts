/**
 * FPA, ΦΠΑ, ΑΦΜ (Αριθμός Φορολογικού Μητρώου, the Greek VAT number).
 *
 * The tax administration gives one number to each taxpayer. A person or
 * company that is not a taxpayer can also ask for one, to do business with
 * public offices, banks or payment companies.
 *
 * The number has 9 digits. The last one is a check digit. The number can be
 * written with the prefix EL or GR. It doesn't show whether the holder is a
 * person or a company.
 *
 * Check digit:
 *
 * The last digit is the check digit. An old number of 8 digits first gets a 0
 * in front. Multiply the first 8 digits, in order, by the weights 256, 128,
 * 64, 32, 16, 8, 4 and 2. Add the results. Divide the sum by 11 and take the
 * remainder. A remainder from 0 to 9 is the check digit. A remainder of 10
 * gives the check digit 0.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2021-01-08, 0.2.6 (855e45c): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/greece-tin.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' ');
  if (err !== null) {
    return [value, err];
  }
  let num = value;
  if (value.startsWith('GR') || value.startsWith('EL')) {
    num = value.slice(2);
  }

  // Old format was 8 digits
  if (num.length === 8) {
    return [`0${num}`, null];
  }
  return [num, null];
}

const impl: Validator = {
  name: 'Greek VAT Number',
  localName: 'Αριθμός Φορολογικού Μητρώου',
  abbreviation: 'ΑΦΜ',
  examples: ['023456780'],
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

    const [front, check] = strings.splitAt(value, -1);

    const sum = front
      .split('')
      .map(v => parseInt(v, 10))
      .reduce((acc, v) => acc * 2 + v, 0);

    if (String(((sum * 2) % 11) % 10) !== check) {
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
