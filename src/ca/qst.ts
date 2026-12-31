/**
 * QST (Quebec Sales Tax Number).
 *
 * The number has 16 characters:
 *
 *   10 digits - A number that identifies the business.
 *   2 letters - QT or TQ. The sources are not clear, so any two letters are
 *               accepted.
 *   4 digits  - A serial number.
 *
 * Check digit:
 *
 * The check digit is the 10th digit. Multiply the first 9 digits, from left
 * to right, by the weights 4, 3, 2, 7, 6, 5, 4, 3, 2. Add the products. Divide
 * the sum by 11 and take the remainder. Subtract the remainder from 11. The
 * check digit is the last digit of the result: 11 gives 1 and 10 gives 0.
 *
 * History:
 *
 * - 2023-07-30, 1.9.11 (f7f91c1): Added.
 *
 * Source
 *    https://www5.services.mrq.gouv.qc.ca/mrqanonyme/g1/g1c/g1c1a_I_ValidationNoTVQ/PageIdentificationNoTVQ.aspx
 *    https://wiki.scn.sap.com/wiki/display/CRM/Canada
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const validRe = /^\d{10}[a-z]{2}\d{4}$/i;

// const ALPHABET = '0123456789X';

const impl: Validator = {
  name: 'Quebec Sales Tax Number',
  localName: '',
  abbreviation: 'QST',
  examples: ['1224002901TQ0001'],
  formats: ['nnnnnnnnnnaannnn'],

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
    if (value.length !== 16) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!validRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check, , serial] = strings.splitAt(value, 9, 10, 12);
    if (serial === '0000') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const sum = weightedSum(front, {
      weights: [4, 3, 2, 7, 6, 5, 4, 3, 2],
      modulus: 11,
    });

    if (String((11 - sum) % 10) !== check) {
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
