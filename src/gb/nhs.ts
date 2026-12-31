/**
 * NHS number (National Health Service patient identifier).
 *
 * The number identifies patients of the National Health Service in England,
 * Wales and the Isle of Man. It has 10 digits, printed as 999 123 4004. The
 * last digit is a modulus 11 check digit; numbers for which it would be 10 are
 * never issued.
 *
 * History:
 *
 * - 2026-12-27, 1.18.0 (#314): Added.
 *
 * Source
 *   https://archive.datadictionary.nhs.uk/DD%20Release%20May%202024/attributes/nhs_number.html
 *   https://en.wikipedia.org/wiki/NHS_number
 *
 * PERSON
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

const impl: Validator = {
  name: 'National Health Service Number',
  localName: 'NHS Number',
  abbreviation: 'NHS',
  examples: ['9991234004'],
  formats: ['nnn nnn nnnn'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    return strings.splitAt(value, 3, 6).join(' ');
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

    // The check digit has weight 1, so a valid number adds up to 0
    const sum = weightedSum(value, {
      weights: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
      modulus: 11,
    });

    if (sum !== 0) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
