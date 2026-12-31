/**
 * IDNO (Moldovan company identification number).
 *
 * The IDNO is the number of a legal entity in Moldova. It has 13 digits:
 *
 * - The first digit is always 1. A number that starts with 2 is the personal
 *   number (IDNP).
 * - The next 3 digits give the year the office gave out the number.
 * - The next 3 digits are the code of the office.
 * - Then come 5 digits for the entity, and a check digit.
 *
 * Differs from python-stdnum, which accepts any first digit. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * History:
 *
 * - 2026-12-31 (#397): Reject numbers that do not start with 1.
 * - 2021-03-26, 0.2.15 (b28a2bb): Added.
 *
 * Source
 *    https://oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Moldova-TIN.pdf
 *    https://www.idno.md
 *    https://kls.md/paves-the-way-for-an-eventual-merger/
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -/');
}

const impl: Validator = {
  name: 'Moldavian Company Identification Number',
  localName: 'Unique State Identification Number',
  abbreviation: 'IDNO',
  examples: ['1008600038413'],
  formats: ['nnnnnnnnnnnnn'],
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
    if (value.length !== 13) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (value[0] !== '1') {
      return { isValid: false, error: new exceptions.InvalidComponent() };
    }

    const [front, check] = strings.splitAt(value, -1);

    const sum = weightedSum(front, {
      weights: [7, 3, 1, 7, 3, 1, 7, 3, 1, 7, 3, 1],
      modulus: 10,
    });
    if (String(sum) !== check) {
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
