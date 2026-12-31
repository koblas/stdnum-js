/**
 * MOA (Thailand Memorandum of Association Number).
 *
 * The Memorandum of Association Number (also known as the Company's Taxpayer
 * Identification Number) is issued by the Department of Business Development
 * (DBD). The number has 13 digits. The last is a check digit, calculated the
 * same way as in the Personal Identity Number (PIN). The number uses a
 * different grouping format and always starts with zero to show that the DBD
 * issued it.
 *
 * History:
 *
 * - 2023-07-04, 1.7.0 (852b406): Added.
 *
 * Source
 *   https://web.archive.org/web/20220805230913/https://www.dbd.go.th/download/pdf_kc/s09/busin_2542-48.pdf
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

const impl: Validator = {
  name: 'Thailand Memorandum of Association Number',
  localName: '',
  abbreviation: 'MOA',
  examples: ['0993000133978'],
  formats: ['n-nn-n-nnn-nnnnn-n'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 1, 3, 4, 7, 12).join('-');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    if (value[0] !== '0') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, 12);

    // same sum as IDNR
    const sum = weightedSum(front, {
      weights: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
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
