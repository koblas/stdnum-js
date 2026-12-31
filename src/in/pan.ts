/**
 * PAN (Permanent Account Number, Indian income tax identifier).
 *
 * The Permanent Account Number (PAN) is an identifier of 10 letters and digits
 * for Indian individuals, families and corporates for income tax purposes. It
 * is also issued to foreign nationals subject to a valid visa.
 *
 * A PAN has 5 letters, 4 digits and 1 check letter. The 4th character gives the
 * type of holder. The 5th character is the 1st letter of the holder's name, or
 * of the holder's surname in case of an 'Individual' PAN. The next 4 digits are
 * serial numbers running from 0001 to 9999. The last character is the check
 * letter. The algorithm that computes it is not documented, so it is not
 * checked.
 *
 * History:
 *
 * - 2026-11-12, 1.17.1 (#260): Set isIndividual from the PAN holder type.
 * - 2023-07-10, 1.9.8 (90932e9): Reject numbers whose four digits are 0000.
 * - 2020-12-29, 0.2.0 (a92d1d3): Added.
 *
 * More information:
 *   https://en.wikipedia.org/wiki/Permanent_account_number
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const PAN_HOLDER_TYPES: Record<string, string> = {
  A: 'Association of Persons (AOP)',
  B: 'Body of Individuals (BOI)',
  C: 'Company',
  F: 'Firm/Limited Liability Partnership',
  G: 'Government Agency',
  H: 'Hindu Undivided Family (HUF)',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  P: 'Individual',
  T: 'Trust',
  K: 'Krish (Trust Krish)',
};
const VALID_PAN_HOLDERS = Object.keys(PAN_HOLDER_TYPES);

const impl: Validator = {
  name: 'Indian Income Tax Identifier',
  localName: 'Permanent Account Number',
  abbreviation: 'PAN',
  examples: ['AAPPV8261K'],
  formats: ['aaaaannnna'],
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
    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (!VALID_PAN_HOLDERS.includes(value[3])) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }
    const [, foo] = strings.splitAt(value, 5, 9);
    if (foo === '0000') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return {
      isValid: true,
      compact: value,
      isIndividual: value[3] === 'P',
      isCompany: value[3] !== 'P',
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
