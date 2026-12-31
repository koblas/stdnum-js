/**
 * Enotna matična številka občana (Unique Master Citizen Number).
 *
 * The EMŠO uniquely identifies people, including foreign citizens living in
 * Slovenia. It is issued by Centralni Register Prebivalstva CRP (Central
 * Citizen Registry). The number has 13 digits. It includes the person's date of
 * birth, a political region of birth and a unique number that encodes the
 * person's gender, followed by a check digit.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - A number is rejected when its sum leaves a remainder of 1.
 *  - Birth dates in the future are rejected.
 *
 * Check digit:
 *
 * The last digit is the check digit. Multiply the first 12 digits, from left to
 * right, by these weights:
 *
 *   7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2
 *
 * Add the results. Divide the sum by 11 and take the remainder. Subtract the
 * remainder from 11. The result is the check digit. When the remainder is 0,
 * the check digit is 0.
 *
 * When the remainder is 1, the result is 10, which is not a single digit. The
 * registry then skips that serial number, so such a number is never valid.
 *
 * History:
 *
 * - 2026-12-31 (#402): Reject numbers that have no check digit.
 * - 2023-07-06, 1.8.0 (15340d3): Added.
 *
 * Source:
 *   https://pisrs.si/api/uradni-list/objava/u1999008.pdf (Decree on the personal identification number, 1999, article 4)
 *   https://en.wikipedia.org/wiki/Unique_Master_Citizen_Number
 *   https://sl.wikipedia.org/wiki/Enotna_matična_številka_občana
 */

import * as exceptions from '../exceptions';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';
import * as jmbg from '../ba/jmbg';

const impl: Validator = {
  ...jmbg,
  name: 'Slovene Unique Master Citizen Number',
  localName: 'Enotna Matična Številka Občana',
  abbreviation: 'EMŠO',
  examples: ['0101006500006'],
  formats: ['nnnnnnnnnnnnn'],

  validate(input: string): ValidateReturn {
    const result = jmbg.validate(input);

    if (!result.isValid) {
      return result;
    }

    // With a remainder of 1 there is no check digit, and the registry skips
    // the serial number. ba/jmbg accepts 0 for it
    const sum = weightedSum(result.compact.slice(0, 12), {
      modulus: 11,
      weights: [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
    });

    if (sum === 1) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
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
