/**
 * TIN (Anguilla Tax Identification Number).
 *
 * The Anguilla Tax Identification Number is issued to individuals and entities
 * for tax purposes. The number has 10 digits in the format XXXXX-XXXXX. The
 * first 5 digits represent the taxpayer's registration number and the last 5
 * digits are a sequence number.
 *
 * TINs are unique numbers that the tax administration system generates
 * automatically. They have 10 digits, including a prefix digit and a check digit. The
 * check digit is not checked.
 *   - Individual TINs start with prefix 1
 *   - Non-Individual (business) TINs start with prefix 2
 *
 * History:
 *
 * - 2025-10-15, 1.11.6 (#138): Added.
 *
 * Source
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Anguilla-TIN.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
// import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'Anguilla Tax Identification Number',
  localName: 'Tax Identification Number',
  abbreviation: 'TIN',
  examples: ['1234567890'],
  formats: ['nnnnn-nnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (value.length !== 10) {
      return value;
    }

    return `${value.substring(0, 5)}-${value.substring(5)}`;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    if (value.length !== 10) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const prefix = value[0];

    if (prefix !== '1' && prefix !== '2') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    // Validate checksum
    //     const [front, check] = strings.splitAt(value, 8);
    //     const sum = weightedSum(front, {
    //       weights: [7, 3, 1, 7, 3, 1, 7, 3],
    //       modulus: 10,
    //     });

    //     if (String(sum) !== check) {
    //       return { isValid: false, error: new exceptions.InvalidChecksum() };
    //     }

    return {
      isValid: true,
      compact: value,
      isIndividual: prefix === '1',
      isCompany: prefix === '2',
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
