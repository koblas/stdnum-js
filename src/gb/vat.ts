/**
 * VAT (United Kingdom (and Isle of Man) VAT registration number).
 *
 * The VAT number has one of these forms:
 *
 * - A standard number of 9 digits.
 * - A 12-digit number: the standard number followed by a 3-digit branch
 *   identifier.
 * - A 5-character number for government departments: GD and 3 digits.
 * - A 5-character number for health authorities: HA and 3 digits.
 * - An 11-character number: GD or HA, then 8888 and 5 digits.
 *
 * Businesses in Northern Ireland that trade goods with the EU use the prefix XI
 * instead of GB, followed by the same number.
 *
 * The 9-digit and 12-digit forms include a check digit based on a weighted
 * sum.
 *
 * Spaces, hyphens and slashes in the number are ignored. Differs from
 * python-stdnum, which ignores a dot and not a slash. See
 * https://github.com/koblas/stdnum-js/blob/main/DIFFERENCES.md.
 *
 * Check digit:
 *
 * In the 9-digit form, the 8th and 9th digits are the check digits. Multiply
 * the first 7 digits by the weights 8, 7, 6, 5, 4, 3, 2 and add the results.
 * Then add the 2-digit number that the 8th and 9th digits make. Divide the
 * total by 97 and take the remainder.
 *
 * - The number passes when the remainder is 0.
 * - When the first 3 digits make a number of 100 or more, the number also
 *   passes when the remainder is 42 or 55.
 *
 * The 12-digit form is checked the same way on its first 9 digits. The 3-digit
 * branch identifier is not part of the check.
 *
 * In the 11-character form, the last 2 digits are the check digits. Read the
 * 3 digits after 8888 as one number. Divide it by 97 and take the remainder.
 * The remainder, written with 2 digits, is the check digits.
 *
 * The 5-character forms have no check digit.
 *
 * History:
 *
 * - 2027-01-01: Format GD and HA numbers without a space, and put a space
 *   before the branch identifier of a 12-digit number.
 * - 2026-12-29, 1.19.0 (#333): Accept the XI prefix of Northern Ireland VAT
 *   numbers.
 * - 2026-11-10, 1.16.0 (#232): Reject unknown prefixes on 5-character numbers.
 * - 2022-12-26, 1.4.11 (098b7c7): Apply the second check, with a remainder of
 *   42 or 55, to numbers whose first 3 digits make 100 or more.
 * - 2021-01-06, 0.2.6 (a0043e8): Added.
 *
 * Sources:
 *   https://www.gov.uk/register-for-vat/selling-or-moving-goods-between-northern-ireland-and-the-eu
 *
 * ENTITY
 */

import * as exceptions from '../exceptions';
import { strings, weightedSum } from '../util';
import { Validator, ValidateReturn } from '../types';

function clean(input: string): ReturnType<typeof strings.cleanUnicode> {
  const [value, err] = strings.cleanUnicode(input, ' -/');
  if (err !== null) {
    return [value, err];
  }
  // XI replaces GB for Northern Ireland businesses that trade goods with the EU
  if (value.startsWith('GB') || value.startsWith('XI')) {
    return [value.slice(2), null];
  }
  return [value, null];
}

const impl: Validator = {
  name: 'United Kingdom (and Isle of Man) VAT Number',
  localName: 'Value Added Tax Registration Number',
  abbreviation: 'VAT Reg No',
  examples: ['980780684', 'GD100'],
  formats: [
    'nnn nnnn nn',
    'nnn nnnn nn nnn',
    'GDnnn',
    'HAnnn',
    'GD8 888n nnnn',
    'HA8 888n nnnn',
  ],
  compact(input: string): string {
    const [value, err] = clean(input);

    if (err) {
      throw err;
    }

    return value;
  },

  format(input: string): string {
    const [value] = clean(input);

    if (/^(GD|HA)\d{3}$/.test(value)) {
      return value;
    }
    if (value.length === 12) {
      return strings.splitAt(value, 3, 7, 9).join(' ');
    }

    return strings.splitAt(value, 3, 7).join(' ');
  },

  validate(input: string): ValidateReturn {
    const [value, error] = clean(input);

    if (error) {
      return { isValid: false, error };
    }

    if (value.length === 5) {
      if (!strings.isdigits(value.slice(2))) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
      const cvalue = parseInt(value.slice(2), 10);
      // GD: government department (below 500), HA: health authority (500 up)
      const government = value.startsWith('GD') && cvalue < 500;
      const health = value.startsWith('HA') && cvalue >= 500;
      if (!government && !health) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
    } else if (
      value.length === 11 &&
      (value.startsWith('GD8888') || value.startsWith('HA8888'))
    ) {
      if (!strings.isdigits(value.slice(6))) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
      const cvalue = parseInt(value.slice(6, 9), 10);
      if (value.startsWith('GD') && cvalue >= 500) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (value.startsWith('HA') && cvalue < 500) {
        return { isValid: false, error: new exceptions.InvalidComponent() };
      }
      if (cvalue % 97 !== parseInt(value.slice(9, 11), 10)) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else if (value.length === 9 || value.length === 12) {
      if (!strings.isdigits(value)) {
        return { isValid: false, error: new exceptions.InvalidFormat() };
      }
      const sum = weightedSum(value.slice(0, 9), {
        weights: [8, 7, 6, 5, 4, 3, 2, 10, 1],
        modulus: 97,
      });
      if (Number(value.substring(0, 3)) >= 100) {
        if (![0, 42, 55].includes(sum)) {
          return { isValid: false, error: new exceptions.InvalidChecksum() };
        }
      } else if (sum !== 0) {
        return { isValid: false, error: new exceptions.InvalidChecksum() };
      }
    } else {
      return { isValid: false, error: new exceptions.InvalidLength() };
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
