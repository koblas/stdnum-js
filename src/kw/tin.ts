/**
 * TIN (الرقم الضريبي, Kuwaiti tax identification number of a company).
 *
 * The Tax Department of the Ministry of Finance gives this number to privately
 * owned companies and other organizations when they register. It is on their tax
 * certificates. It has 6 digits. No structure and no check digit are published,
 * so only the length and the digits are checked.
 *
 * People don't get this number. A person who needs a tax identification number
 * uses the civil number, which is `kw/civilid`.
 *
 * History:
 *
 * - 2026-12-29, 1.19.0 (#340): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/kuwait-tin.pdf
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Kuwaiti Tax Identification Number',
  localName: 'الرقم الضريبي',
  abbreviation: 'TIN',
  examples: ['123456'],
  formats: ['nnnnnn'],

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
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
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
