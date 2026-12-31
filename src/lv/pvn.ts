/**
 * PVN (Pievienotās vērtības nodokļa reģistrācijas numurs, Latvian VAT number).
 *
 * The PVN is an 11-digit number. It refers to either a legal entity or a
 * natural person. For a legal entity, the first digit is > 3. For a natural
 * person, it should be the same as the personal code (personas kods).
 * Personal codes issued before July 2017 start with 6 digits that give the
 * birth date in the form ddmmyy. Newer codes start with 3 and a digit from 2 to
 * 9. Their other digits are random, so they hold no birth date.
 *
 * Check digit:
 *
 * The rule depends on the first digits.
 *
 * A number that starts with 32 to 39 is a newer personal code. It has no check
 * digit, because its digits are random. A typing mistake in it is not caught.
 *
 * Any other number that starts with 0, 1, 2 or 3 is an older personal code. The
 * check digit is the last digit. Multiply the first 10 digits, from left to
 * right, by these weights:
 *
 *   10, 5, 8, 4, 2, 1, 6, 3, 7, 9
 *
 * Add the results and add 1. Divide the sum by 11 and take the remainder. A
 * remainder from 0 to 9 is the check digit. A remainder of 10 gives the check
 * digit 0.
 *
 * A number that starts with 4 or more belongs to a legal entity. It has no
 * separate check digit: all 11 digits take part. Multiply them, from left to
 * right, by these weights:
 *
 *   9, 1, 4, 8, 3, 10, 2, 5, 7, 6, 1
 *
 * Add the results. Divide the sum by 11 and take the remainder. The number is
 * valid when the remainder is 3.
 *
 * Differences from python-stdnum (see
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md):
 *  - Personal codes that start with 33 to 39 are accepted.
 *  - No check digit is verified for personal codes that start with 32 to 39.
 *
 * History:
 *
 * - 2026-12-31 (#400): Accept new personal codes without a check digit.
 * - 2026-12-31 (#378): Change the local name from "Pievienotās Vērtības
 *   Nodokļa" to "Pievienotās Vērtības Nodokļa Reģistrācijas Numurs".
 * - 2026-12-31 (#361): Accept personal codes starting with 33 to 39.
 * - 2026-11-08, 1.14.0 (#198): Accept personal codes without a birth date.
 * - 2023-08-30, 1.10.0 (34b1c1f): Reject a birth date in the future.
 * - 2021-03-25, 0.2.15 (502530d): Added.
 *
 * Source
 *   https://likumi.lv/ta/id/296185 (section 6, personal codes)
 *   https://www.pmlp.gov.lv/en/change-personal-identity-number (personal codes)
 *   https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/latvia-tin.pdf
 *
 * PERSON/ENTITY
 */

import * as exceptions from '../exceptions';
import { isValidDate, strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  return strings.cleanUnicode(input, ' -', 'LV');
}

const impl: Validator = {
  name: 'Latvian VAT Number',
  localName: 'Pievienotās Vērtības Nodokļa Reģistrācijas Numurs',
  abbreviation: 'PVN',
  examples: ['40003521600', '16117519997'],
  formats: ['nnnn nnnn nnn', 'nnnnnn-nnnnn'],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if ('0123'.includes(value[0])) {
      return strings.splitAt(value, 6).join('-');
    }

    return strings.splitAt(value, 4, 8).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }
    if (value.length !== 11) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    if (!strings.isdigits(value)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const isIndividual = '0123'.includes(value[0]);

    // Personal codes issued since 2017-07-01 start with 32 to 39. Their other
    // digits are random, so they have no birth date and no check digit
    if (/^3[2-9]/.test(value)) {
      return {
        isValid: true,
        compact: value,
        isIndividual: true,
        isCompany: false,
      };
    }

    if (isIndividual) {
      const [dd, mm, yy, century] = strings.splitAt(value, 2, 4, 6, 7);

      if (!isValidDate(`${18 + parseInt(century, 10)}${yy}`, mm, dd, true)) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }

      const [front, check] = strings.splitAt(value, -1);

      const sum =
        1 +
        weightedSum(front, {
          weights: [10, 5, 8, 4, 2, 1, 6, 3, 7, 9],
          modulus: 11,
        });

      if (String((sum % 11) % 10) !== check) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else {
      const sum = weightedSum(value, {
        weights: [9, 1, 4, 8, 3, 10, 2, 5, 7, 6, 1],
        modulus: 11,
      });

      if (sum !== 3) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    }

    return {
      isValid: true,
      compact: value,
      isIndividual,
      isCompany: !isIndividual,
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
