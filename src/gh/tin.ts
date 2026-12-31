/**
 * TIN (Taxpayer Identification Number, Ghana tax number).
 *
 * The Ghana Revenue Authority (GRA) issues this number to individuals who are
 * not eligible for the Ghanacard PIN and to other entities. The number has 11
 * letters and digits. It begins with one of these prefixes:
 *
 *   P00 For Individuals.
 *   C00 For Companies limited by guarantee, shares, Unlimited (i.e organisation
 *       required to register with the RGD).
 *   G00 Government Agencies, MDAs.
 *   Q00 Foreign Missions, Employees of foreign missions.
 *   V00 Public Institutions, Trusts, Co-operatives, Foreign Shareholder
 *       (Offshore), (Entities not registered by RGD).
 *
 * Since 1 April 2021, the PIN on the Ghana Card is the TIN of individuals. It has
 * 3 letters, 8 or 9 digits, and a check character. The letters are GHA, or the
 * country code of a foreigner. The check character is a digit or a letter. No
 * rule for it was found, so only the format is checked. Companies and other
 * legal entities keep the 11 characters.
 *
 * Differs from python-stdnum, which only accepts the 11 character TIN. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * In the 11-character TIN, the last character is the check digit. Take the nine
 * digits after the first letter. Multiply them by 1, 2, 3, 4, 5, 6, 7, 8 and 9,
 * and add the results. Divide the sum by 11 and take the remainder. The
 * remainder is the check digit. A remainder of 10 is written as X.
 *
 * The Ghana Card PIN ends with a check character. How it is calculated is not
 * published, so it is not checked.
 *
 * History:
 *
 * - 2026-12-31 (#383): Mark numbers that people and companies share as both.
 * - 2026-12-29, 1.19.0 (#337): Accept Ghana Card PINs.
 * - 2026-11-10, 1.16.0 (#253): Reject letters in the digits.
 * - 2023-07-06, 1.8.2 (0572dd2): Added.
 *
 * Source
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/ghana-tin.pdf
 *   https://gra.gov.gh/tin/
 *   https://gra.gov.gh/tin/tin-faq/
 *
 * ENTITY/PERSON
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -');
}

// The check digit covers digits only, so only the last character can be X
const validRe = /^[PCGQV]00\d{7}[\dX]$/;
const ghanaCardRe = /^[A-Z]{3}\d{8,9}[\dA-Z]$/;

const ALPHABET = '0123456789X';

const impl: Validator = {
  name: 'Taxpayer Identification Number',
  localName: '',
  abbreviation: 'TIN',
  examples: ['C0000803561', 'C001095242X', 'GHA0000000000'],
  formats: ['annnnnnnnnc', 'aaa-nnnnnnnnn-c', 'aaa-nnnnnnnn-c'],

  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (ghanaCardRe.test(value)) {
      return strings.splitAt(value, 3, value.length - 1).join('-');
    }

    return value;
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length === 12 || value.length === 13) {
      if (!ghanaCardRe.test(value)) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }

      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }

    if (!validRe.test(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const [, front, check] = strings.splitAt(value, 1, 10);

    const sum = weightedSum(front, {
      weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      modulus: 11,
    });

    if (ALPHABET[sum] !== check) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: value,
      // Q is for foreign missions and also for the people who work there
      isIndividual: 'PQ'.includes(value[0]),
      isCompany: value[0] !== 'P',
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
