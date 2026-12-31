/**
 * Btw-identificatienummer (Omzetbelastingnummer, the Dutch VAT number).
 *
 * The btw-identificatienummer (previously the btw-nummer) is the Dutch number
 * that identifies the parties in a transaction for which VAT is due. The
 * btw-nummer is used when dealing with the tax agency. The
 * btw-identificatienummer (EORI-nummer) can be used when dealing with other
 * companies. However, the two are used interchangeably.
 *
 * The btw-nummer has an RSIN or BSN followed by the letter B and two digits
 * that identify the number of the company created. The btw-identificatienummer
 * has a similar format, but its check digit is calculated differently and it
 * does not contain the BSN.
 *
 * Check digit:
 *
 * A number is valid when it passes one of two checks. The number is first
 * written as 9 digits, the letter B and 2 digits, with zeros added in front
 * when it is shorter.
 *
 * The first check is the one for the btw-nummer. The check digit is the 9th
 * digit. Multiply the first 8 digits, from left to right, by the weights 9, 8,
 * 7, 6, 5, 4, 3 and 2. Add the results. Divide the sum by 11 and take the
 * remainder. The remainder is the check digit. A number with a remainder of 10
 * does not pass this check.
 *
 * The second check is the one for the btw-identificatienummer. It has no single
 * check digit. Write NL in front of the 12 characters. Replace each letter with
 * a number of two digits: N becomes 23, L becomes 21 and B becomes 11. This
 * gives one long number of 17 digits. Divide it by 97 and take the remainder.
 * The number passes when the remainder is 1.
 *
 * History:
 *
 * - 2026-11-20, 1.17.3 (#269): Return invalid for empty input instead of
 *   throwing.
 * - 2026-11-10, 1.16.0 (#249): Reject an all-zero number or suffix.
 * - 2021-03-28, 0.3.0 (6167700): Added.
 *
 * Source
 *   https://en.wikipedia.org/wiki/VAT_identification_number
 *   https://nl.wikipedia.org/wiki/Btw-nummer_(Nederland)
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings } from '../util';
import { Validator, ValidateReturn } from '../types';
import { mod97base10Validate, weightedSum } from '../util/checksum';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -.', 'NL');

  if (err) {
    return [value, err];
  }

  // Plain slices: splitAt drops empty parts, so a short value left `a`
  // undefined and threw.
  return [`${value.slice(0, -3).padStart(9, '0')}${value.slice(-3)}`, null];
}

const impl: Validator = {
  name: 'Dutch VAT Number',
  localName: 'Btw-identificatienummer',
  abbreviation: 'Btw-nr.',
  examples: ['004495445B01'],
  formats: ['nnnnnnnnnBnn'],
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
    if (value.length !== 12) {
      return { isValid: false, error: new exceptions.InvalidLength() };
    }
    const [a, b, c] = strings.splitAt(value, 9, 10);
    if (!strings.isdigits(a) || !strings.isdigits(c)) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    // Neither the number nor the suffix after the B can be all zeros
    if (parseInt(a, 10) === 0 || parseInt(c, 10) === 0) {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }
    if (b !== 'B') {
      return { isValid: false, error: new exceptions.InvalidFormat() };
    }

    const sum = weightedSum(a, {
      weights: [9, 8, 7, 6, 5, 4, 3, 2, -1],
      modulus: 11,
    });

    if (sum % 11 !== 0 && !mod97base10Validate(`NL${a}${b}${c}`)) {
      return { isValid: false, error: new exceptions.InvalidChecksum() };
    }

    return {
      isValid: true,
      compact: `${a}${b}${c}`,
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
