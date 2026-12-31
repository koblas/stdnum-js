/**
 * ID number (Mauritian national identifier).
 *
 * The Mauritian national ID number is a unique identifier of 14 alphanumeric
 * characters. It is assigned at birth to identify individuals. It is shown
 * on the National Identity Card.
 *
 * The number has one letter and thirteen digits:
 *  - the first character of the person's surname at birth
 *  - 2 digits for day of birth
 *  - 2 digits for month of birth
 *  - 2 digits for year of birth
 *  - 6 digit unique id
 *  - a check digit
 *
 * History:
 *
 * - 2026-11-10, 1.16.0 (#234): Check the birth date.
 * - 2026-11-08, 1.13.1 (#194): Accept check digit 0.
 * - 2021-03-26, 0.2.15 (b32f321): Added.
 *
 * Source
 *     https://web.archive.org/web/20200813031731/http://mnis.govmu.org/English/ID%20Card/Pages/default.aspx
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const nidRe = /^[A-Z][0-9]+[0-9A-Z]$/;

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' ');
}

const impl: Validator = {
  name: 'Mauritian National Identifier',
  localName: 'National Identifier',
  abbreviation: 'NID',
  examples: ['M090497290349B', 'L2207971502833'],
  formats: ['annnnnnnnnnnnc'],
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
    if (value.length !== 14) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!nidRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, -1);
    const sum = weightedSum(front, {
      weights: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
      alphabet: ALPHABET,
      modulus: 17,
    });

    if (ALPHABET[(17 - sum) % 17] !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    // DDMMYY birth date; the century is not encoded
    const [dd, mm, yy] = strings.splitAt(value.slice(1, 7), 2, 4);
    if (!isValidDate(`20${yy}`, mm, dd)) {
      return { isValid: false, error: new exceptions.InvalidComponent() };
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
