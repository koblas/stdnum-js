/**
 * OGM-VCS (Belgian structured communication for bank transfers).
 *
 * The OGM-VCS (gestructureerde mededeling, communication structurée) is a
 * 12-digit payment reference, printed as +++010/8068/17183+++.
 *
 * Check digit:
 *
 * The last two digits are the check digits. Read the first 10 digits as one
 * number. Divide it by 97 and take the remainder. The remainder, written with
 * two digits, is the check digits: 7 is written 07. When the remainder is 0,
 * the check digits are 97.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#309): Added.
 *
 * Source
 *   https://febelfin.be/en/publications/2023/febelfin-banking-standards-for-online-banking
 *     (OGM-VCS document)
 *
 * BANK
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' +/');
}

const impl: Validator = {
  name: 'Belgian Structured Communication',
  localName: 'Gestructureerde mededeling / Communication structurée',
  abbreviation: 'OGM-VCS',
  examples: ['010806817183'],
  formats: ['nnn/nnnn/nnnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 7).join('/');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value) || /^0+$/.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [front, check] = strings.splitAt(value, 10);

    if ((parseInt(front, 10) % 97 || 97) !== parseInt(check, 10)) {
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
