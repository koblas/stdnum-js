/**
 * GST (Canadian Sales Tax Number)
 *
 * It is the long form of the BN (see ca/bn).
 *
 *   9 digits - Business number to identify the business. It is the Business Number.
 *   2 letters - The program identifier, always RT for a GST/HST account.
 *   4 digits - A reference number to identify each account a business may have within a program type.
 *
 * History:
 *
 * - 2027-01-02: Format the number in groups, as 75403 9725 RT 0001.
 * - 2026-12-31 (#378): Change the English name from "Goods and service Tax
 *   Number" to "Goods and Services Tax Number". Change the local name from
 *   "Goods and service Tax Number" to "Goods and Services Tax Number".
 * - 2026-12-30, 1.19.1 (#349): Accept charity and other program accounts,
 *   require RT for GST.
 * - 2023-07-30, 1.9.11 (f7f91c1): Added.
 *
 * Source
 *   https://wiki.scn.sap.com/wiki/display/CRM/Canada
 *   https://www.canada.ca/en/revenue-agency/cra-canada.html
 *   https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/rc4022/general-information-gst-hst-registrants.html
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { validate as bnValidate, format as bnFormat } from './bn';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const validRe = /^\d{9}[A-Z]{2}\d{4}$/i;

// const ALPHABET = '0123456789X';

const impl: Validator = {
  name: 'Goods and Services Tax Number',
  localName: 'Goods and Services Tax Number',
  abbreviation: 'GST',
  examples: ['754039725RT0001'],
  formats: ['nnnnn nnnn RT nnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    // A GST number is a business number, so it is written the same way
    return bnFormat(value);
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 15) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!validRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    // A GST is a BN15 with the program identifier RT
    const result = bnValidate(value);

    if (result.isValid && value.slice(9, 11) !== 'RT') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    return result;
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
